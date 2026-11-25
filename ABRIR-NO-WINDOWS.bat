@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
py -3 abrir.py
goto end
:python
where python >nul 2>nul
if errorlevel 1 goto missing
python abrir.py
goto end
:missing
echo Para abrir no PC, instale o Python 3 ou publique a pasta app conforme o LEIA-ME.
:end
if errorlevel 1 pause
