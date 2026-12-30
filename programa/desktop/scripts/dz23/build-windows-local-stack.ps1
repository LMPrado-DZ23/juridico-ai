param(
    [Parameter(Mandatory = $true)][string]$Prepared,
    [Parameter(Mandatory = $true)][string]$Cache,
    [Parameter(Mandatory = $true)][string]$AuthDestination
)

$ErrorActionPreference = 'Stop'
if (-not $IsWindows) { throw 'A preparação do stack exige Windows.' }

$desktop = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$programa = [IO.Path]::GetFullPath((Join-Path $desktop '..'))
$localStack = Join-Path $desktop 'local-stack'
$preparedPath = [IO.Path]::GetFullPath($Prepared)
$cachePath = [IO.Path]::GetFullPath($Cache)
$authPath = [IO.Path]::GetFullPath($AuthDestination)

foreach ($path in @($preparedPath, $cachePath, $authPath)) {
    if (-not [IO.Path]::IsPathRooted($path)) { throw 'Os caminhos do build devem ser absolutos.' }
}
if (Test-Path -LiteralPath $localStack) {
    throw 'local-stack já existe; use um checkout limpo para evitar misturar artefatos.'
}

$prepare = Join-Path $desktop 'scripts\dz23\prepare-windows-services.py'
$auth = Join-Path $desktop 'scripts\dz23\build-windows-auth.ps1'
python -B $prepare --destination $preparedPath --cache $cachePath
if ($LASTEXITCODE -ne 0) { throw 'Preparação dos serviços Windows reprovada.' }

& $auth -Prepared $preparedPath -Cache $cachePath -Destination $authPath
if ($LASTEXITCODE -ne 0) { throw 'Compilação do GoTrue Windows reprovada.' }

$bin = Join-Path $localStack 'bin'
New-Item -ItemType Directory -Path $bin | Out-Null
Copy-Item -LiteralPath (Join-Path $preparedPath 'bin\pg') -Destination (Join-Path $bin 'pg') -Recurse
Copy-Item -LiteralPath (Join-Path $preparedPath 'bin\postgrest.exe') -Destination (Join-Path $bin 'postgrest.exe')
Copy-Item -LiteralPath (Join-Path $authPath 'gotrue.exe') -Destination (Join-Path $bin 'gotrue.exe')
Copy-Item -LiteralPath (Join-Path $authPath 'gotrue-migrations') -Destination (Join-Path $bin 'gotrue-migrations') -Recurse
Copy-Item -LiteralPath (Join-Path $authPath 'LICENSE-GoTrue') -Destination (Join-Path $bin 'LICENSE-GoTrue')
Copy-Item -LiteralPath (Join-Path $authPath 'gotrue-build.json') -Destination (Join-Path $bin 'gotrue-build.json')

  node (Join-Path $desktop 'scripts\fetch-windows-service-notices.mjs') (Join-Path $bin 'notices') `
    '17.12-1-edb' 'v14.12' 'v2.189.0' '4fa66ba71d8c55b5c95cd5635766ed8bbae6d96a'
if ($LASTEXITCODE -ne 0) { throw 'Avisos de licença dos serviços não foram obtidos.' }

foreach ($required in @(
    'bin\pg\bin\postgres.exe', 'bin\pg\bin\initdb.exe', 'bin\pg\bin\pg_ctl.exe',
    'bin\pg\share\extension\pgcrypto.control', 'bin\pg\share\extension\pg_trgm.control',
    'bin\postgrest.exe', 'bin\gotrue.exe', 'bin\gotrue-migrations'
)) {
    if (-not (Test-Path -LiteralPath (Join-Path $localStack $required))) {
        throw "Artefato obrigatório ausente no stack: $required"
    }
}

Write-Output "Stack Windows preparado em $localStack"
