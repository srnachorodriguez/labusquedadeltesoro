<#
  La Busqueda del Tesoro - compilar e instalar en un movil Android (Windows / PowerShell)

  Uso (desde la carpeta del proyecto):
    powershell -ExecutionPolicy Bypass -File tools\instalar-android.ps1

  Opciones:
    -Curso N        Curso de la app: 2 (por defecto, piratas) o 4 (espacio).
    -SoloCompilar   Genera el APK pero no lo instala.
    -SoloInstalar   No compila: instala el ultimo APK generado.
    -Limpio         Hace "gradlew clean" antes de compilar.
    -Dispositivo X  Serial del dispositivo (si hay varios conectados; ver "adb devices").
    -SinAbrir       No abre la app al terminar de instalar.
    -ConservarDatos No borra la partida guardada. Sin esta opcion, cada instalacion
                    desinstala la app anterior y borra sus datos para probar desde cero.

  Firma:
    La primera vez crea tu clave propia en la carpeta "La Busqueda del Tesoro - clave",
    al lado de la carpeta del proyecto
    (con la contrasena en un .txt al lado). GUARDA UNA COPIA DE ESA CARPETA: sin ella
    no se pueden publicar actualizaciones que se instalen encima de la version anterior.

  Requisitos:
    - Node.js 24 o superior (https://nodejs.org)
    - Android SDK (Android Studio lo instala en %LOCALAPPDATA%\Android\Sdk)
    - JDK 21 (sirve el que trae Android Studio en "Android Studio\jbr")
    - Movil con "Depuracion USB" activada y conectado por cable
#>
[CmdletBinding()]
param(
  [string]$Curso = "2",
  [switch]$SoloCompilar,
  [switch]$SoloInstalar,
  [switch]$Limpio,
  [string]$Dispositivo = "",
  [switch]$SinAbrir,
  [switch]$ConservarDatos
)

$ErrorActionPreference = "Stop"
$Root0 = Split-Path -Parent $PSScriptRoot
$datos = Join-Path $Root0 "cursos\$Curso\curso.json"
if (-not (Test-Path $datos)) { Write-Host "ERROR: no existe el curso $Curso (falta cursos\$Curso\curso.json)" -ForegroundColor Red; exit 1 }
$C = Get-Content $datos -Raw -Encoding UTF8 | ConvertFrom-Json
$AppId = $C.appId
$Flavor = $C.flavor
$NombreApk = $C.apk
$env:CURSO = $Curso
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Paso($texto) { Write-Host "`n==> $texto" -ForegroundColor Cyan }
function Ok($texto)   { Write-Host "    $texto" -ForegroundColor Green }
function Fallo($texto) { Write-Host "`nERROR: $texto" -ForegroundColor Red; exit 1 }

function Ejecutar([string]$exe, [string[]]$argumentos) {
  & $exe @argumentos
  if ($LASTEXITCODE -ne 0) { Fallo "Fallo el comando: $exe $($argumentos -join ' ')" }
}

# ---------------------------------------------------------------- Node
Paso "Comprobando Node.js"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { Fallo "No encuentro Node.js. Instala la version 24 o superior desde https://nodejs.org" }
$nodeVer = (& node -v).TrimStart("v")
if ([int]($nodeVer.Split(".")[0]) -lt 24) { Fallo "Tienes Node $nodeVer y Capacitor necesita Node 24 o superior." }
Ok "Node $nodeVer"

# ---------------------------------------------------------------- Android SDK
Paso "Buscando el Android SDK"
$sdk = $null
foreach ($c in @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT, "$env:LOCALAPPDATA\Android\Sdk", "C:\Android\Sdk")) {
  if ($c -and (Test-Path (Join-Path $c "platform-tools"))) { $sdk = $c; break }
}
if (-not $sdk) { Fallo "No encuentro el Android SDK. Define la variable ANDROID_HOME con su ruta." }
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$adb = Join-Path $sdk "platform-tools\adb.exe"
if (-not (Test-Path $adb)) { Fallo "No encuentro adb.exe en $sdk\platform-tools" }
Ok $sdk

# ---------------------------------------------------------------- JDK
Paso "Buscando Java (JDK 21)"
function VersionJava([string]$dir) {
  $java = Join-Path $dir "bin\java.exe"
  if (-not (Test-Path $java)) { return 0 }
  $salida = & cmd /c "`"$java`" -version 2>&1"
  if ("$salida" -match 'version "(\d+)') { return [int]$Matches[1] }
  return 0
}
$candidatos = @(
  $env:JAVA_HOME,
  "$env:ProgramFiles\Android\Android Studio\jbr",
  "$env:LOCALAPPDATA\Programs\Android Studio\jbr"
)
$candidatos += Get-ChildItem -Directory -ErrorAction SilentlyContinue `
  "$env:ProgramFiles\Eclipse Adoptium", "$env:ProgramFiles\Java", "$env:ProgramFiles\Microsoft" |
  Where-Object { $_.Name -match "jdk" } | ForEach-Object { $_.FullName }
$jdk = $null
foreach ($c in $candidatos) {
  if ($c -and (VersionJava $c) -ge 21) { $jdk = $c; break }
}
if (-not $jdk) { Fallo "Necesito un JDK 21 o superior. Instala Android Studio (trae uno) o Temurin 21, o define JAVA_HOME." }
$env:JAVA_HOME = $jdk
$env:Path = "$jdk\bin;$env:Path"
Ok "$jdk (Java $(VersionJava $jdk))"

# ---------------------------------------------------------------- Dependencias y contenido
$marca = "node_modules\.package-lock.json"
if (-not (Test-Path $marca) -or (Get-Item $marca).LastWriteTime -lt (Get-Item "package-lock.json").LastWriteTime) {
  Paso "Instalando dependencias (npm ci, la primera vez o si han cambiado)"
  Ejecutar "npm.cmd" @("ci")
}

$apk = "android\app\build\outputs\apk\$Flavor\release\app-$Flavor-release.apk"
if (-not $SoloInstalar) {
  Paso "Validando el contenido"
  Ejecutar "npm.cmd" @("run", "validate", "--", $Curso)

  Paso "Copiando la web al proyecto Android (cap sync)"
  Ejecutar "npx.cmd" @("cap", "sync", "android")

  # local.properties con la ruta del SDK (Gradle la necesita)
  $sdkEscapado = $sdk.Replace("\", "\\").Replace(":", "\:")
  Set-Content -Path "android\local.properties" -Value "sdk.dir=$sdkEscapado" -Encoding ASCII

  # ---------------------------------------------------------------- Clave propia para firmar
  $props = "android\keystore.properties"
  if (-not (Test-Path $props)) {
    Paso "Creando tu clave propia para firmar la app (solo la primera vez)"
    # Junto a la carpeta del proyecto (fuera de git). En Documentos, Windows a veces bloquea la escritura.
    $carpetaClave = Join-Path (Split-Path (Get-Location).Path -Parent) "La Busqueda del Tesoro - clave"
    $clave = Join-Path $carpetaClave "la-busqueda-del-tesoro.keystore"
    $txt = Join-Path $carpetaClave "CONTRASENA - no borrar.txt"
    New-Item -ItemType Directory -Force -Path $carpetaClave | Out-Null
    if (-not (Test-Path $carpetaClave)) { Fallo "No he podido crear la carpeta $carpetaClave" }
    if ((Test-Path $clave) -and -not (Test-Path $txt)) {
      # Clave a medio crear (sin contrasena guardada): no sirve, se aparta y se crea otra
      Rename-Item $clave ("la-busqueda-del-tesoro.sin-contrasena-" + (Get-Date -Format "yyyyMMdd-HHmmss") + ".keystore")
    }
    if (Test-Path $clave) {
      $pass = ((Get-Content $txt | Where-Object { $_ -match '^Contrasena: ' }) -replace '^Contrasena: ', '').Trim()
      Ok "Uso la clave que ya tenias en $carpetaClave"
    } else {
      $abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'.ToCharArray()
      $bytes = New-Object byte[] 24
      [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
      $pass = -join ($bytes | ForEach-Object { $abc[$_ % $abc.Length] })
      $keytool = Join-Path $jdk "bin\keytool.exe"
      # keytool escribe sus avisos por la salida de error: que PowerShell no los tome por un fallo
      $antes = $ErrorActionPreference; $ErrorActionPreference = "Continue"
      if (-not (Test-Path $keytool)) { Fallo "No encuentro keytool en $keytool" }
      $salida = & $keytool -genkeypair -keystore $clave -storetype PKCS12 -alias tesoro -keyalg RSA -keysize 2048 -validity 10000 `
        -storepass $pass -dname "CN=La Busqueda del Tesoro, O=Nacho Rodriguez, C=ES" -noprompt 2>&1 | ForEach-Object { "$_" }
      $codigo = $LASTEXITCODE
      $ErrorActionPreference = $antes
      if ($codigo -ne 0 -or -not (Test-Path $clave)) {
        $salida | ForEach-Object { Write-Host "    $_" -ForegroundColor Yellow }
        Fallo "keytool no ha podido crear la clave (codigo $codigo) en $clave"
      }
      Set-Content -Path $txt -Encoding UTF8 -Value @(
        "Clave de firma de La Busqueda del Tesoro",
        "Archivo: la-busqueda-del-tesoro.keystore   Alias: tesoro",
        "Contrasena: $pass",
        "",
        "GUARDA UNA COPIA DE ESTA CARPETA (USB, nube...). Si se pierde, las nuevas versiones",
        "no se podran instalar encima de las anteriores y las familias perderian su progreso.")
      Ok "Clave creada en $carpetaClave"
      Write-Host "    IMPORTANTE: guarda una copia de esa carpeta en un sitio seguro." -ForegroundColor Yellow
    }
    # Properties de Java: barras normales y caracteres no ASCII como \uXXXX (por si la carpeta lleva tildes)
    $ruta = -join ($clave.Replace("\", "/").ToCharArray() | ForEach-Object { if ([int]$_ -gt 127) { '\u{0:x4}' -f [int]$_ } else { $_ } })
    Set-Content -Path $props -Encoding ASCII -Value @("storeFile=$ruta", "storePassword=$pass", "keyAlias=tesoro", "keyPassword=$pass")
  }

  # ---------------------------------------------------------------- Compilar
  Paso "Compilando el APK firmado (la primera vez tarda varios minutos)"
  Push-Location android
  try {
    if ($Limpio) { Ejecutar ".\gradlew.bat" @("clean") }
    $tarea = "assemble" + $Flavor.Substring(0,1).ToUpper() + $Flavor.Substring(1) + "Release"
    Ejecutar ".\gradlew.bat" @($tarea)
  } finally { Pop-Location }

  if (-not (Test-Path $apk)) { Fallo "No se ha generado $apk" }
  New-Item -ItemType Directory -Force -Path "dist" | Out-Null
  Copy-Item $apk "dist\$NombreApk" -Force
  $mb = [math]::Round((Get-Item $apk).Length / 1MB, 1)
  Ok "APK listo (curso $Curso): dist\$NombreApk ($mb MB)"
  # Copia en docs para probar la web en el ordenador. No se sube con git: el APK se publica en GitHub Releases
  Copy-Item $apk "docs\$NombreApk" -Force
} elseif (-not (Test-Path $apk)) { Fallo "Aun no hay ningun APK compilado: lanza el script sin -SoloInstalar." }

if ($SoloCompilar) { exit 0 }

# ---------------------------------------------------------------- Instalar
Paso "Buscando el movil (adb)"
& $adb start-server | Out-Null
$lineas = & $adb devices | Select-Object -Skip 1 | Where-Object { $_.Trim() -ne "" }
$listos = @($lineas | Where-Object { $_ -match "\tdevice$" } | ForEach-Object { ($_ -split "\t")[0] })
$sinPermiso = @($lineas | Where-Object { $_ -match "\tunauthorized$" })

if ($Dispositivo) {
  if ($listos -notcontains $Dispositivo) { Fallo "El dispositivo $Dispositivo no esta conectado o no ha autorizado la depuracion." }
  $serial = $Dispositivo
} elseif ($listos.Count -eq 1) {
  $serial = $listos[0]
} elseif ($listos.Count -gt 1) {
  Fallo "Hay varios dispositivos: $($listos -join ', '). Elige uno con -Dispositivo <serial>."
} elseif ($sinPermiso.Count -gt 0) {
  Fallo "El movil esta conectado pero no ha autorizado la depuracion. Desbloquealo y acepta el aviso 'Permitir depuracion USB', y vuelve a lanzar el script."
} else {
  Fallo "No veo ningun movil. Conectalo por USB, activa 'Depuracion USB' en Opciones de desarrollador y elige el modo 'Transferencia de archivos'."
}
$modelo = (& $adb -s $serial shell getprop ro.product.model).Trim()
Ok "$modelo ($serial)"

if (-not $ConservarDatos) {
  Paso "Borrando la instalacion anterior y sus datos (para probar desde cero)"
  $previa = & $adb -s $serial shell pm list packages $AppId 2>&1
  if ("$previa" -match [regex]::Escape("package:$AppId")) {
    & $adb -s $serial uninstall $AppId | Out-Null
    Ok "App anterior desinstalada (partida, ajustes y amigos borrados)"
  } else {
    Ok "No habia ninguna instalacion anterior"
  }
}

Paso "Instalando La Busqueda del Tesoro"
# adb escribe los fallos por la salida de error: se recogen sin que PowerShell pare el script
function AdbInstalar([string[]]$extra) {
  $antes = $ErrorActionPreference; $ErrorActionPreference = "Continue"
  $r = & $adb -s $serial install @extra $apk 2>&1 | ForEach-Object { "$_" }
  $ErrorActionPreference = $antes
  $t = ($r -join "`n"); Write-Host "    $t"; return $t
}
$salida = AdbInstalar @("-r", "-d")
if ($salida -match "INSTALL_FAILED_UPDATE_INCOMPATIBLE") {
  Write-Host "    La version instalada esta firmada con otra clave (la de pruebas o la de GitHub)." -ForegroundColor Yellow
  Write-Host "    Hay que desinstalarla; se perdera el progreso guardado en ese movil." -ForegroundColor Yellow
  $r = Read-Host "    Desinstalar y volver a instalar? (s/n)"
  if ($r -ne "s") { Fallo "Instalacion cancelada." }
  & $adb -s $serial uninstall $AppId | Out-Null
  $salida = AdbInstalar @("-r")
}
if ($salida -match "INSTALL_FAILED_USER_RESTRICTED|INSTALL_FAILED_ABORTED") {
  Write-Host "    El movil ha rechazado la instalacion por USB." -ForegroundColor Yellow
  Write-Host "    - En Xiaomi/Redmi/POCO: Ajustes > Ajustes adicionales > Opciones de desarrollador >" -ForegroundColor Yellow
  Write-Host "      activa 'Instalar via USB' (y 'Depuracion USB (ajustes de seguridad)')." -ForegroundColor Yellow
  Write-Host "    - Al instalar, mira el movil: suele salir un aviso que hay que aceptar en pocos segundos." -ForegroundColor Yellow
  $r = Read-Host "    Cuando lo tengas, pulsa Intro para reintentar (o escribe n para salir)"
  if ($r -eq "n") { Fallo "Instalacion cancelada. Puedes reintentar sin compilar con: tools\instalar-android.ps1 -SoloInstalar" }
  $salida = AdbInstalar @("-r", "-d")
}
if ($salida -notmatch "Success") { Fallo "adb no ha podido instalar el APK." }
Ok "Instalada"
if (-not $ConservarDatos) {
  # Por si Android restaura una copia de seguridad antigua al reinstalar
  & $adb -s $serial shell pm clear $AppId | Out-Null
  Ok "Datos de la app limpios: empezara desde la bienvenida"
}

if (-not $SinAbrir) {
  & $adb -s $serial shell monkey -p $AppId -c android.intent.category.LAUNCHER 1 | Out-Null
  Ok "Abriendo la app en el movil. A navegar, grumete!"
}
