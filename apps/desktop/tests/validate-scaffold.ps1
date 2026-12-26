$ErrorActionPreference = 'Stop'

$desktopRoot = Split-Path -Parent $PSScriptRoot
$configPath = Join-Path $desktopRoot 'src-tauri/tauri.conf.json'
$capabilityPath = Join-Path $desktopRoot 'src-tauri/capabilities/default.json'
$cargoPath = Join-Path $desktopRoot 'src-tauri/Cargo.toml'
$iconPath = Join-Path $desktopRoot 'src-tauri/icons/icon.ico'

foreach ($path in @($configPath, $capabilityPath, $cargoPath)) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Arquivo obrigatório ausente: $path"
    }
}

if (-not (Test-Path -LiteralPath $iconPath -PathType Leaf)) {
    throw "Ícone nativo ausente: $iconPath"
}

$config = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
$capability = Get-Content -LiteralPath $capabilityPath -Raw | ConvertFrom-Json

if ($config.build.devUrl -ne 'http://localhost:5173') {
    throw 'devUrl inesperada.'
}

if ($config.build.frontendDist -ne '../dist') {
    throw 'frontendDist inesperado.'
}

if ($config.bundle.active -ne $false) {
    throw 'Bundle nativo não pode ser ativado sem homologação.'
}

$windowLabels = @($config.app.windows | ForEach-Object { $_.label })
if ($windowLabels.Count -ne 1 -or $windowLabels[0] -ne 'main') {
    throw 'Somente a janela main pode ser configurada nesta fatia.'
}

$csp = [string]$config.app.security.csp
$cspDirectives = @{}
foreach ($segment in $csp -split ';') {
    $tokens = @($segment.Trim() -split '\s+' | Where-Object { $_ })
    if ($tokens.Count -eq 0) { continue }
    $name = $tokens[0].ToLowerInvariant()
    if ($cspDirectives.ContainsKey($name)) { throw "Diretiva CSP duplicada: $name" }
    $cspDirectives[$name] = @($tokens | Select-Object -Skip 1)
}

$expectedCsp = @{
    'default-src' = @("'self'")
    'base-uri' = @("'self'")
    'object-src' = @("'none'")
    'frame-ancestors' = @("'none'")
    'script-src' = @("'self'")
    'style-src' = @("'self'", "'unsafe-inline'")
    'img-src' = @("'self'", 'data:', 'blob:')
    'font-src' = @("'self'", 'data:')
    'connect-src' = @("'self'")
    'form-action' = @("'self'")
}
foreach ($directive in $expectedCsp.Keys) {
    $actual = @($cspDirectives[$directive])
    if ($null -eq $cspDirectives[$directive] -or ($actual -join ' ') -ne ($expectedCsp[$directive] -join ' ')) {
        throw "Política CSP inesperada em $directive."
    }
}
$unexpectedDirectives = @($cspDirectives.Keys | Where-Object { -not $expectedCsp.ContainsKey($_) })
if ($unexpectedDirectives.Count -gt 0 -or $cspDirectives.Count -ne $expectedCsp.Count) {
    throw "CSP contém diretiva não aprovada: $($unexpectedDirectives -join ', ')"
}
foreach ($directive in $cspDirectives.Keys) {
    $sources = @($cspDirectives[$directive])
    if ($sources -contains '*' -or $sources -contains "'unsafe-eval'" -or $sources -contains "'wasm-unsafe-eval'") {
        throw "CSP contém origem insegura em $directive."
    }
    if ($directive -ne 'style-src' -and $sources -contains "'unsafe-inline'") {
        throw "CSP permite inline fora de style-src em $directive."
    }
}

$permissions = @($capability.permissions)
if ($permissions.Count -ne 0) {
    throw 'A capacidade padrão deve permanecer sem permissões concedidas.'
}

if ($capability.identifier -ne 'default' -or $capability.local -ne $true -or $null -ne $capability.remote) {
    throw 'Capability deve ser local, default e sem escopo remoto.'
}

$capabilityWindows = @($capability.windows)
if ($capabilityWindows.Count -ne 1 -or $capabilityWindows[0] -ne 'main') {
    throw 'Capability deve estar limitada à janela main.'
}

$cargoText = Get-Content -LiteralPath $cargoPath -Raw
foreach ($forbiddenPlugin in @('tauri-plugin-shell', 'tauri-plugin-fs', 'tauri-plugin-dialog', 'tauri-plugin-process', 'tauri-plugin-http')) {
    if ($cargoText -match [regex]::Escape($forbiddenPlugin)) {
        throw "Plugin nativo fora do escopo encontrado: $forbiddenPlugin"
    }
}

if ($cargoText -match 'tauri-plugin-[a-z-]+') {
    throw 'Nenhum plugin Tauri nativo pode ser habilitado nesta fatia.'
}

Write-Output 'PASS: scaffold Tauri 2 mínimo, CSP e permissões explícitas validados.'
