<#
  La Busqueda del Tesoro - compilar los APK de todos los cursos de la carpeta cursos

  Uso (desde la carpeta del proyecto):
    powershell -ExecutionPolicy Bypass -File tools\compilar-todo.ps1

  Opciones:
    -Cursos 2,4       Solo esos cursos (por defecto, todos).
    -Instalar         Ademas instala cada uno en el movil conectado, sin borrar la partida guardada.

  Cada APK queda en dist\ y en docs\, igual que con instalar-android.ps1.
#>
[CmdletBinding()]
param(
  [string]$Cursos = "",
  [switch]$Instalar
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
if ($Cursos) { $lista = @($Cursos -split "[,; ]+" | Where-Object { $_ }) }
else {
  $lista = @(Get-ChildItem -Directory (Join-Path $Root "cursos") |
    Where-Object { Test-Path (Join-Path $_.FullName "curso.json") } | ForEach-Object { $_.Name } | Sort-Object { [int]$_ })
}
if ($lista.Count -eq 0) { Write-Host "ERROR: no hay ningun curso en la carpeta cursos" -ForegroundColor Red; exit 1 }

# Cada curso en su propio proceso: asi un fallo no deja a medias las variables del siguiente
foreach ($n in $lista) {
  Write-Host "`n================ Curso $n ================" -ForegroundColor Magenta
  $opciones = @("-ExecutionPolicy", "Bypass", "-File", (Join-Path $PSScriptRoot "instalar-android.ps1"), "-Curso", $n)
  if ($Instalar) { $opciones += @("-ConservarDatos", "-SinAbrir") } else { $opciones += "-SoloCompilar" }
  & powershell @opciones
  if ($LASTEXITCODE -ne 0) { Write-Host "`nERROR: ha fallado el curso $n. Los siguientes no se han compilado." -ForegroundColor Red; exit 1 }
}
Write-Host "`nListo: cursos $($lista -join ', ')" -ForegroundColor Green
