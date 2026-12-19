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

$csp = [string]$config.app.security.csp
foreach ($requiredDirective in @("default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "script-src 'self'")) {
    if ($csp -notlike "*$requiredDirective*") {
        throw "Diretiva CSP ausente: $requiredDirective"
    }
}

if ($csp -match 'unsafe-eval') {
    throw 'CSP não pode permitir unsafe-eval.'
}

if ($csp -match 'connect-src\s+[^;]*\bhttps:') {
    throw 'CSP não pode permitir qualquer origem HTTPS.'
}

$permissions = @($capability.permissions)
if ($permissions.Count -ne 0) {
    throw 'A capacidade padrão deve permanecer sem permissões concedidas.'
}

$cargoText = Get-Content -LiteralPath $cargoPath -Raw
foreach ($forbiddenPlugin in @('tauri-plugin-shell', 'tauri-plugin-fs', 'tauri-plugin-dialog', 'tauri-plugin-process', 'tauri-plugin-http')) {
    if ($cargoText -match [regex]::Escape($forbiddenPlugin)) {
        throw "Plugin nativo fora do escopo encontrado: $forbiddenPlugin"
    }
}

Write-Output 'PASS: scaffold Tauri 2 mínimo, CSP e permissões explícitas validados.'
