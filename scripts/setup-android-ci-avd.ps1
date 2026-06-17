param(
  [string]$AvdName = "GravityCrema_API35_CI",
  [string]$Package = "system-images;android-35;default;x86_64",
  [string]$Device = "pixel_5"
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$LocalJdk = Join-Path $Root ".tools\jdk21\jdk-21.0.11+10"

if (Test-Path (Join-Path $LocalJdk "bin\java.exe")) {
  $env:JAVA_HOME = $LocalJdk
  $env:PATH = "$(Join-Path $LocalJdk 'bin');$env:PATH"
}

$Sdk = if ($env:ANDROID_HOME) {
  $env:ANDROID_HOME
} elseif ($env:ANDROID_SDK_ROOT) {
  $env:ANDROID_SDK_ROOT
} else {
  Join-Path $env:LOCALAPPDATA "Android\Sdk"
}

$SdkManager = Join-Path $Sdk "cmdline-tools\latest\bin\sdkmanager.bat"
$AvdManager = Join-Path $Sdk "cmdline-tools\latest\bin\avdmanager.bat"
$Emulator = Join-Path $Sdk "emulator\emulator.exe"

$env:ANDROID_AVD_HOME = if ($env:ANDROID_AVD_HOME) {
  $env:ANDROID_AVD_HOME
} else {
  Join-Path $env:USERPROFILE ".android\.android\avd"
}

if (!(Test-Path $SdkManager)) {
  throw "No se encontro sdkmanager: $SdkManager"
}

if (!(Test-Path $AvdManager)) {
  throw "No se encontro avdmanager: $AvdManager"
}

if (!(Test-Path $Emulator)) {
  throw "No se encontro emulator: $Emulator"
}

Write-Host "== Android CI AVD =="
Write-Host "SDK: $Sdk"
Write-Host "AVD home: $env:ANDROID_AVD_HOME"
Write-Host "AVD name: $AvdName"
Write-Host "System image: $Package"

$InstalledPackagePath = Join-Path $Sdk ($Package.Replace(";", "\"))
if (!(Test-Path $InstalledPackagePath)) {
  Write-Host "[RUN] Installing $Package"
  "y" | & $SdkManager --sdk_root=$Sdk $Package
} else {
  Write-Host "[OK] System image already installed"
}

$AvdPath = Join-Path $env:ANDROID_AVD_HOME "$AvdName.avd"
if (!(Test-Path $AvdPath)) {
  Write-Host "[RUN] Creating AVD $AvdName"
  "no" | & $AvdManager create avd -n $AvdName -k $Package -d $Device
} else {
  Write-Host "[OK] AVD already exists"
}

Write-Host ""
Write-Host "Available AVDs:"
& $Emulator -list-avds

Write-Host ""
Write-Host "Done. Smoke test default uses $AvdName."
