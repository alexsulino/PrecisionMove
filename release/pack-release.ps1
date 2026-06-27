# Empacota Precision Move para distribuição
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Version = (Get-Content "$Root\VERSION" -Raw).Trim()
$OutDir = Join-Path $Root "release"
$ZipPath = Join-Path $OutDir "PrecisionMove-v$Version.zip"
$Staging = Join-Path $OutDir "_staging"

$ExcludeDirs = @(".git", "release", "build", "logs", "node_modules", "coverage", ".vscode", ".idea")
$ExcludeFiles = @("*.log", "*.tmp", "*.cache", "Thumbs.db", "Desktop.ini", ".DS_Store", "pack-release.ps1")

Write-Host "[release] Precision Move v$Version"

if (Test-Path $Staging) { Remove-Item $Staging -Recurse -Force }
New-Item -ItemType Directory -Path $Staging | Out-Null

Get-ChildItem $Root -Force | Where-Object {
    $_.Name -notin $ExcludeDirs
} | ForEach-Object {
    Copy-Item $_.FullName -Destination $Staging -Recurse -Force
}

# Remove logs gerados no staging
$StagingLogs = Join-Path $Staging "logs"
if (Test-Path $StagingLogs) {
    Get-ChildItem $StagingLogs -File | Remove-Item -Force
}

if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }
Compress-Archive -Path (Join-Path $Staging "*") -DestinationPath $ZipPath -Force
Remove-Item $Staging -Recurse -Force

Write-Host "[release] OK: $ZipPath"
