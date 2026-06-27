@echo off
REM Precision Move — Desinstalador Windows
setlocal EnableDelayedExpansion

set "DEST=%APPDATA%\Adobe\CEP\extensions\PrecisionMove"

echo ============================================
echo  Precision Move — Desinstalador
echo ============================================
echo.

if exist "%DEST%" (
    echo Removendo:
    echo %DEST%
    rmdir /S /Q "%DEST%"
    echo Extensao removida com sucesso.
) else (
    echo Nenhuma instalacao encontrada em:
    echo %DEST%
)

echo.
echo Reinicie o Adobe Illustrator se estiver aberto.
echo.
pause
