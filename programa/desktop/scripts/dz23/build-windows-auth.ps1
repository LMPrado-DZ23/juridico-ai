param(
    [Parameter(Mandatory = $true)][string]$Prepared,
    [Parameter(Mandatory = $true)][string]$Cache,
    [Parameter(Mandatory = $true)][string]$Destination
)

$ErrorActionPreference = 'Stop'
if (-not $IsWindows) { throw 'A compilação exige PowerShell no Windows.' }
function Assert-LocalPathWithoutLinks([string]$Value) {
    $absolute = [IO.Path]::GetFullPath($Value)
    if ($absolute -notmatch '^[A-Za-z]:[\\/]') { throw 'Caminho local absoluto obrigatório.' }
    $cursor = $absolute
    while ($cursor) {
        if (Test-Path -LiteralPath $cursor) {
            if ((Get-Item -LiteralPath $cursor -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw 'Link ou junction não permitido no caminho.'
            }
        }
        $next = Split-Path -Parent $cursor
        if ($next -eq $cursor) { break }
        $cursor = $next
    }
    return $absolute
}
$preparedPath = Assert-LocalPathWithoutLinks $Prepared
$cachePath = Assert-LocalPathWithoutLinks $Cache
$destinationPath = Assert-LocalPathWithoutLinks $Destination
if (Test-Path -LiteralPath $destinationPath) { throw 'O destino deve ser novo.' }
$parent = Split-Path -Parent $destinationPath
if (-not (Test-Path -LiteralPath $parent -PathType Container)) { throw 'O pai do destino deve existir.' }
$tempRoot = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\') + '\'
if (-not $destinationPath.StartsWith($tempRoot, [StringComparison]::OrdinalIgnoreCase) -and
    $destinationPath -notmatch '(?i)[\\/]build[\\/]') { throw 'Use um destino de build ou temporário.' }

# O inventário confiável vem dos bytes do ZIP oficial conferido pelo pin.
# Um manifesto local, mesmo completo, não substitui essa comparação.
python -B (Join-Path $PSScriptRoot 'verify-windows-toolchain.py') --prepared $preparedPath --cache $cachePath
if ($LASTEXITCODE -ne 0) { throw 'Ferramenta diverge do pacote oficial fixado.' }
$go = Join-Path $preparedPath 'toolchain/go/bin/go.exe'
$patch = Join-Path $PSScriptRoot 'gotrue-windows.patch'
if (-not (Test-Path -LiteralPath $patch -PathType Leaf)) { throw 'Patch de compatibilidade ausente.' }
$commit = '4fa66ba71d8c55b5c95cd5635766ed8bbae6d96a'
$version = 'v2.189.0-dz23.windows.1'
New-Item -ItemType Directory -Path $destinationPath | Out-Null
$source = Join-Path $destinationPath 'source'
git -c core.autocrlf=false init --quiet $source
if ($LASTEXITCODE -ne 0) { throw 'Falha ao preparar fonte.' }
git -C $source -c core.autocrlf=false fetch --quiet --depth 1 https://github.com/supabase/auth $commit
if ($LASTEXITCODE -ne 0) { throw 'Falha ao obter commit fixado.' }
git -C $source -c core.autocrlf=false checkout --quiet --detach FETCH_HEAD
if ($LASTEXITCODE -ne 0 -or (git -C $source rev-parse HEAD) -ne $commit) { throw 'Origem divergente.' }
git -C $source apply --check $patch
if ($LASTEXITCODE -ne 0) { throw 'Patch incompatível com a origem.' }
git -C $source apply $patch
if ($LASTEXITCODE -ne 0) { throw 'Patch não aplicado.' }

$env:GOROOT = Join-Path $preparedPath 'toolchain/go'
$env:GOENV = 'off'
$env:GOEXPERIMENT = ''
$env:CGO_ENABLED = '0'
$env:GOOS = 'windows'
$env:GOARCH = 'amd64'
$env:GOTOOLCHAIN = 'local'
$env:GOWORK = 'off'
$env:GOFLAGS = '-mod=readonly'
$env:GOPROXY = 'https://proxy.golang.org'
$env:GOSUMDB = 'sum.golang.org'
$env:GONOSUMDB = ''
$env:GOPRIVATE = ''
$env:GONOPROXY = ''
$env:GOPATH = Join-Path $destinationPath 'go-path'
$env:GOCACHE = Join-Path $destinationPath 'go-cache'
$env:GOMODCACHE = Join-Path $destinationPath 'module-cache'
$reportedToolchain = & $go version
if ($LASTEXITCODE -ne 0 -or $reportedToolchain.Trim() -ne 'go version go1.25.8 windows/amd64') { throw 'Ferramenta Go incompatível.' }
$binary = Join-Path $destinationPath 'gotrue.exe'
Push-Location $source
try {
    & $go test -count=3 cmd/dz23_listener_windows.go cmd/dz23_listener_windows_test.go
    if ($LASTEXITCODE -ne 0) { throw 'Teste do listener reprovado.' }
    & $go build -trimpath -ldflags "-X github.com/supabase/auth/internal/utilities.Version=$version" -o $binary .
    if ($LASTEXITCODE -ne 0) { throw 'Compilação reprovada.' }
    $reported = & $binary version
    if ($LASTEXITCODE -ne 0 -or $reported.Trim() -ne $version) { throw 'Versão do binário divergente.' }
} finally { Pop-Location }
Copy-Item -LiteralPath (Join-Path $source 'LICENSE') -Destination (Join-Path $destinationPath 'LICENSE-GoTrue')
Copy-Item -LiteralPath (Join-Path $source 'migrations') -Destination (Join-Path $destinationPath 'gotrue-migrations') -Recurse
@{
    version = $version; source_commit = $commit
    toolchain = 'go1.25.8 windows/amd64'
    patch_sha256 = (Get-FileHash -LiteralPath $patch -Algorithm SHA256).Hash.ToLowerInvariant()
    binary_sha256 = (Get-FileHash -LiteralPath $binary -Algorithm SHA256).Hash.ToLowerInvariant()
} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $destinationPath 'gotrue-build.json') -Encoding utf8
Write-Output 'GoTrue Windows compilado e teste de listener aprovado; serviço completo ainda requer smoke.'
