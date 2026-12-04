param(
  [int]$WebPort = 5173,
  [switch]$Preview,
  [switch]$NoWeb,
  [switch]$SkipInstall,
  [switch]$Validate,
  [switch]$AndroidDebug,
  [switch]$AndroidBundle
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogDir = Join-Path $Root "logs"
$WebLog = Join-Path $LogDir "web.log"

function Write-Section {
  param([string]$Title)
  Write-Host ""
  Write-Host "== $Title ==" -ForegroundColor Cyan
}

function Test-Tool {
  param([string]$Name)
  $command = Get-Command $Name -ErrorAction SilentlyContinue
  if ($command) {
    Write-Host "[OK] $Name -> $($command.Source)"
    return $true
  }

  Write-Host "[WARN] $Name no encontrado en PATH" -ForegroundColor Yellow
  return $false
}

function Test-PortListening {
  param([int]$Port)
  $connection = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
  return [bool]$connection
}

function Start-WebServer {
  param(
    [int]$Port,
    [switch]$UsePreview
  )

  if (Test-PortListening -Port $Port) {
    Write-Host "[OK] Ya existe un servidor escuchando en http://127.0.0.1:$Port"
    return
  }

  if (!(Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir | Out-Null
  }

  $scriptName = if ($UsePreview) { "preview" } else { "dev" }
  $command = "cd /d `"$Root`" && npm run $scriptName -- --host 127.0.0.1 --port $Port > `"$WebLog`" 2>&1"

  Write-Host "[RUN] npm run $scriptName -- --host 127.0.0.1 --port $Port"
  Start-Process -FilePath "cmd.exe" -ArgumentList "/c", $command -WindowStyle Hidden | Out-Null

  Start-Sleep -Seconds 2

  if (Test-PortListening -Port $Port) {
    Write-Host "[OK] Web levantada en http://127.0.0.1:$Port"
    Write-Host "[LOG] $WebLog"
  } else {
    Write-Host "[WARN] No se pudo confirmar el servidor web. Revisa $WebLog" -ForegroundColor Yellow
  }
}

Set-Location $Root

$LocalJdk = Join-Path $Root ".tools\jdk21\jdk-21.0.11+10"
if (Test-Path (Join-Path $LocalJdk "bin\java.exe")) {
  $env:JAVA_HOME = $LocalJdk
  $env:PATH = "$(Join-Path $LocalJdk 'bin');$env:PATH"
}

Write-Section "gravitU - CERO"
Write-Host "Raiz: $Root"
Write-Host "Fecha: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

Write-Section "Infraestructura del producto"
Write-Host "- Frontend: Vite + React + TypeScript"
Write-Host "- Juego: motor 2048 propio en src/game"
Write-Host "- Persistencia: localStorage para save, preferencias, stats y logros"
Write-Host "- PWA: public/manifest.webmanifest + service worker"
Write-Host "- Android: Capacitor 7, appId com.gravitycrema.oncecrema"
Write-Host "- Android SDK: minSdk 23, compileSdk 35, targetSdk 35"
Write-Host "- Builds: dist, APK debug y AAB release"
Write-Host "- AVD QA/CI recomendado: GravityCrema_API35_CI sin Google Play"

Write-Section "MCP y agentes de productividad"
Write-Host "- MCP disponibles en esta sesion Codex:"
Write-Host "  - mcp__openaiDocs__: documentacion oficial OpenAI cuando se necesite"
Write-Host "  - mcp__codex_apps__canva: integracion Canva para diseno/documentos si se solicita"
Write-Host "- Agentes disponibles en esta sesion Codex:"
Write-Host "  - multi_agent_v1: explorer, worker y default"
Write-Host "- Nota operativa:"
Write-Host "  Los MCP y agentes son del host Codex. No son procesos npm del repo y no se pueden levantar desde PowerShell."
Write-Host "  Este script los documenta y deja el proyecto listo para que Codex los use rapido."
Write-Host "  En esta sesion ya se invoco MCP OpenAI docs, list_mcp_resources, tool_search y un agente explorer."

Write-Section "Herramientas locales"
$hasNode = Test-Tool "node"
$hasNpm = Test-Tool "npm"
$hasJava = Test-Tool "java"
Test-Tool "adb" | Out-Null

if (Test-Path (Join-Path $LocalJdk "bin\java.exe")) {
  Write-Host "[OK] JAVA_HOME configurado para esta sesion: $env:JAVA_HOME"
}

if (!$hasNode -or !$hasNpm) {
  throw "Node.js y npm son obligatorios para levantar la app."
}

if (!$hasJava) {
  Write-Host "[WARN] Java no esta disponible. La web puede correr, pero Android fallara." -ForegroundColor Yellow
}

Write-Section "Android local"
$androidHome = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { $env:ANDROID_SDK_ROOT }
if ($androidHome) {
  Write-Host "[OK] Android SDK detectado: $androidHome"
} else {
  Write-Host "[WARN] ANDROID_HOME/ANDROID_SDK_ROOT no esta configurado. Los builds Android pueden fallar." -ForegroundColor Yellow
}

$defaultAvdHome = Join-Path $env:USERPROFILE ".android\.android\avd"
$ciAvd = Join-Path $defaultAvdHome "GravityCrema_API35_CI.avd"
if (Test-Path $ciAvd) {
  Write-Host "[OK] AVD QA/CI detectado: GravityCrema_API35_CI"
} else {
  Write-Host "[WARN] Falta AVD QA/CI GravityCrema_API35_CI. Ejecuta npm run android:setup-avd." -ForegroundColor Yellow
}

$keystoreProperties = Join-Path $Root "android\keystore.properties"
$uploadKeystore = Join-Path $Root "android\keystores\once-crema-upload.jks"

if (Test-Path $keystoreProperties) {
  Write-Host "[OK] android\keystore.properties existe"
} else {
  Write-Host "[WARN] Falta android\keystore.properties. android:bundle release no podra firmar." -ForegroundColor Yellow
}

if (Test-Path $uploadKeystore) {
  Write-Host "[OK] Keystore local detectado en android\keystores"
  Write-Host "[SEC] No subir keystores ni passwords al repositorio."
} else {
  Write-Host "[WARN] No se detecto android\keystores\once-crema-upload.jks" -ForegroundColor Yellow
}

Write-Section "Dependencias"
if (!(Test-Path (Join-Path $Root "node_modules")) -and !$SkipInstall) {
  Write-Host "[RUN] npm ci"
  npm ci
} elseif (Test-Path (Join-Path $Root "node_modules")) {
  Write-Host "[OK] node_modules existe"
} else {
  Write-Host "[WARN] node_modules no existe y se uso -SkipInstall" -ForegroundColor Yellow
}

Write-Section "Scripts npm disponibles"
npm run

if ($Validate) {
  Write-Section "Validacion"
  foreach ($step in @("typecheck", "test", "build")) {
    npm run $step
    if ($LASTEXITCODE -ne 0) { throw "Validacion fallida en npm run $step (codigo $LASTEXITCODE)." }
  }
}

if ($AndroidDebug) {
  Write-Section "Android debug"
  npm run android:debug
}

if ($AndroidBundle) {
  Write-Section "Android release bundle"
  if (!(Test-Path $keystoreProperties)) {
    throw "No se puede ejecutar android:bundle sin android\keystore.properties."
  }
  npm run android:bundle
}

if (!$NoWeb) {
  Write-Section "Servidor web"
  Start-WebServer -Port $WebPort -UsePreview:$Preview
}

Write-Section "Rutas utiles"
Write-Host "- Web dev: http://127.0.0.1:$WebPort"
Write-Host "- APK debug: android\app\build\outputs\apk\debug\gravitU-debug.apk"
Write-Host "- AAB release: android\app\build\outputs\bundle\release\app-release.aab"
Write-Host "- Estado del proyecto: ESTADO_PROYECTO.md"
Write-Host "- Logs web: logs\web.log"

Write-Host ""
Write-Host "CERO completado." -ForegroundColor Green
