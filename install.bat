@echo off
REM Precision Move v2.1 — Instalador Windows
setlocal EnableDelayedExpansion

set "SRC=%~dp0"
set "DEST=%APPDATA%\Adobe\CEP\extensions\PrecisionMove"

echo ============================================
echo  Precision Move v2.1 — Instalador
echo ============================================
echo.

if not exist "%DEST%" mkdir "%DEST%"

echo Copiando arquivos para:
echo %DEST%
echo.

xcopy /E /I /Y "%SRC%*" "%DEST%\" /EXCLUDE:%~dp0install-exclude.txt 2>nul
if errorlevel 1 (
    robocopy "%SRC%" "%DEST%" /E /XD logs /XF install.bat install-exclude.txt *.log
)

echo.
echo Habilitando modo desenvolvedor CEP...
reg add "HKCU\Software\Adobe\CSXS.9" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
reg add "HKCU\Software\Adobe\CSXS.10" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1
reg add "HKCU\Software\Adobe\CSXS.11" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul 2>&1

echo.
echo Instalacao concluida.
echo Reinicie o Adobe Illustrator.
echo Abra: Janela ^> Extensoes ^> Precision Move
echo.
pause
