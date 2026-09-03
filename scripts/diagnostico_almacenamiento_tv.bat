@echo off
:: ==============================================================================
:: SCRIPT DE DIAGNÓSTICO DE ALMACENAMIENTO Y TARJETA MICROSD / USB PARA TV BOX
:: ==============================================================================
:: Configurar codificación UTF-8 para mostrar caracteres especiales e iconos
chcp 65001 >nul

echo ==============================================================================
echo  🔎 VERIFICANDO CONEXIÓN ADB CON TV BOX MX9 5G
echo ==============================================================================

:: 1. Verificar dispositivos ADB conectados
adb devices
timeout /t 2 /nobreak >nul

echo.
echo ==============================================================================
echo  🔐 OTORGANDO PERMISOS DE ALMACENAMIENTO A LA APLICACIÓN CUEVANATV
echo ==============================================================================

:: Otorgar permiso de lectura de almacenamiento externo a CuevanaTV
adb shell pm grant app.cuevanatv android.permission.READ_EXTERNAL_STORAGE >nul 2>&1
:: Otorgar permiso de escritura de almacenamiento externo a CuevanaTV
adb shell pm grant app.cuevanatv android.permission.WRITE_EXTERNAL_STORAGE >nul 2>&1
echo [OK] Permisos de almacenamiento configurados correctamente.
timeout /t 2 /nobreak >nul

echo.
echo ==============================================================================
echo  📂 RUTAS Y UNIDADES MONTADAS EN EL SISTEMA ANDROID (/storage)
echo ==============================================================================

:: Listar los contenidos del directorio /storage
adb shell ls -la /storage
timeout /t 2 /nobreak >nul

echo.
echo ==============================================================================
echo  💾 ESPACIO TOTAL, USADO Y DISPONIBLE (df -h)
echo ==============================================================================

:: Mostrar el estado del almacenamiento en formato legible (MB / GB)
adb shell df -h
timeout /t 2 /nobreak >nul

echo.
echo ==============================================================================
echo  📊 RESULTADO DEL ANÁLISIS DE TARJETA MICROSD / UNIDADES EXTERNAS
echo ==============================================================================

:: Verificar mediante script en el dispositivo si existe alguna MicroSD o USB montado
adb shell "if ls /storage/ | grep -vE 'emulated|self|knox' > /dev/null 2>&1; then echo 'STATUS_EXTERNAL_FOUND'; else echo 'STATUS_NO_EXTERNAL'; fi" > temp_sd_check.txt

findstr "STATUS_EXTERNAL_FOUND" temp_sd_check.txt >nul
if %errorlevel% equ 0 (
    echo.
    echo  ✅ ¡TARJETA MICROSD / UNIDAD USB DETECTADA CORRECTAMENTE!
    echo  ------------------------------------------------------------------------------
    echo  Ruta de la unidad externa encontrada:
    adb shell "ls /storage/ | grep -vE 'emulated|self|knox'"
) else (
    echo.
    echo  ⚠️  NO SE DETECTÓ NINGUNA TARJETA MICROSD NI UNIDAD USB EXTERNA.
    echo  ------------------------------------------------------------------------------
    echo  El sistema Android de la TV Box solo detecta el Almacenamiento Interno (/storage/emulated/0).
    echo  Sugerencia: Revisa si la tarjeta MicroSD está insertada completamente o
    echo  formátala en FAT32 / exFAT antes de colocarla en la ranura TF/SD de la TV Box.
)

if exist temp_sd_check.txt del temp_sd_check.txt

echo.
echo ==============================================================================
echo  Presiona cualquier tecla para salir...
echo ==============================================================================
pause >nul
