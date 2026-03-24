@echo off
REM Verifica se já existe um processo mongoose.exe rodando
tasklist /FI "IMAGENAME eq mongoose.exe" | find /I "mongoose.exe" >nul

IF ERRORLEVEL 1 (
    echo Servidor nao encontrado. Iniciando Mongoose...
    start mongoose.exe -l http://localhost:8080 -d .
    timeout /t 2 >nul
) ELSE (
    echo Servidor ja esta rodando.
)

REM Tenta abrir no Chrome, se não existir abre no Firefox
set LINK=http://localhost:8080/index.html

where chrome >nul 2>nul
IF %ERRORLEVEL%==0 (
    start chrome "%LINK%"
) ELSE (
    where firefox >nul 2>nul
    IF %ERRORLEVEL%==0 (
        start firefox "%LINK%"
    ) ELSE (
        echo Nenhum navegador suportado encontrado (Chrome ou Firefox).
    )
)


