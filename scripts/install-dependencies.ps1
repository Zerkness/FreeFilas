# Script de instalacion automatica de dependencias - FreeFilas
# Este script instala y configura automaticamente lo que es posible

Write-Host "=== INSTALACION AUTOMATICA DE DEPENDENCIAS - FREEFILAS ===" -ForegroundColor Green
Write-Host ""

# Funcion para verificar si un comando existe
function Test-Command {
    param([string]$Command)
    try {
        Get-Command $Command -ErrorAction Stop | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Verificar Node.js
Write-Host "1. Verificando Node.js..." -ForegroundColor Yellow
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "   OK: Node.js $nodeVersion instalado" -ForegroundColor Green
    
    # Verificar version minima
    $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($versionNumber -lt 18) {
        Write-Host "   ADVERTENCIA: Se recomienda Node.js 18+" -ForegroundColor Yellow
    }
}
else {
    Write-Host "   ERROR: Node.js no esta instalado" -ForegroundColor Red
    Write-Host "   ACCION REQUERIDA: Instalar Node.js 18+ desde https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Verificar npm
Write-Host "2. Verificando npm..." -ForegroundColor Yellow
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "   OK: npm $npmVersion instalado" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: npm no esta disponible" -ForegroundColor Red
    exit 1
}

# Instalar dependencias del proyecto principal
Write-Host "3. Instalando dependencias del proyecto principal..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "   OK: Dependencias principales instaladas" -ForegroundColor Green
}
catch {
    Write-Host "   ERROR: Error al instalar dependencias principales" -ForegroundColor Red
    exit 1
}

# Instalar dependencias del backend
Write-Host "4. Instalando dependencias del backend..." -ForegroundColor Yellow
try {
    Set-Location "src\backend"
    npm install
    Write-Host "   OK: Dependencias del backend instaladas" -ForegroundColor Green
    Set-Location "..\.."  # Volver al directorio raiz
}
catch {
    Write-Host "   ERROR: Error al instalar dependencias del backend" -ForegroundColor Red
    Set-Location "..\.."  # Asegurar que volvemos al directorio raiz
    exit 1
}

# Instalar dependencias del frontend
Write-Host "5. Instalando dependencias del frontend..." -ForegroundColor Yellow
try {
    Set-Location "src\frontend"
    npm install
    Write-Host "   OK: Dependencias del frontend instaladas" -ForegroundColor Green
    Set-Location "..\.."  # Volver al directorio raiz
}
catch {
    Write-Host "   ERROR: Error al instalar dependencias del frontend" -ForegroundColor Red
    Set-Location "..\.."  # Asegurar que volvemos al directorio raiz
    exit 1
}

# Verificar archivo .env
Write-Host "6. Configurando archivo .env..." -ForegroundColor Yellow
$envPath = "src\backend\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "   Copiando .env.example a .env..." -ForegroundColor Gray
    Copy-Item "src\backend\.env.example" $envPath
    Write-Host "   OK: Archivo .env creado" -ForegroundColor Green
}
else {
    Write-Host "   OK: Archivo .env ya existe" -ForegroundColor Green
}

# Verificar Docker
Write-Host "7. Verificando Docker..." -ForegroundColor Yellow
if (Test-Command "docker") {
    Write-Host "   OK: Docker esta instalado" -ForegroundColor Green
    $dockerAvailable = $true
}
else {
    Write-Host "   INFO: Docker no esta instalado" -ForegroundColor Blue
    $dockerAvailable = $false
}

Write-Host ""
Write-Host "=== RESUMEN DE INSTALACION ===" -ForegroundColor Green
Write-Host ""
Write-Host "COMPONENTES INSTALADOS AUTOMATICAMENTE:" -ForegroundColor Green
Write-Host "  - Dependencias de Node.js (proyecto principal)" -ForegroundColor White
Write-Host "  - Dependencias del backend" -ForegroundColor White
Write-Host "  - Dependencias del frontend" -ForegroundColor White
Write-Host "  - Archivo .env configurado" -ForegroundColor White
Write-Host ""

Write-Host "COMPONENTES QUE NECESITAS INSTALAR MANUALMENTE:" -ForegroundColor Red
Write-Host ""

if (-not $dockerAvailable) {
    Write-Host "1. DOCKER DESKTOP (RECOMENDADO)" -ForegroundColor Red
    Write-Host "   - Descarga: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    Write-Host "   - Instala Docker Desktop" -ForegroundColor Yellow
    Write-Host "   - Reinicia el sistema" -ForegroundColor Yellow
    Write-Host "   - Ejecuta: .\scripts\setup-dev.ps1" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   ALTERNATIVA SIN DOCKER:" -ForegroundColor Blue
}

Write-Host "2. POSTGRESQL" -ForegroundColor Red
Write-Host "   - Descarga: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
Write-Host "   - Instala PostgreSQL 15+" -ForegroundColor Yellow
Write-Host "   - Usuario: postgres, Password: password" -ForegroundColor Yellow
Write-Host "   - Puerto: 5432" -ForegroundColor Yellow
Write-Host ""

Write-Host "3. REDIS" -ForegroundColor Red
Write-Host "   OPCION A - Memurai (Redis para Windows):" -ForegroundColor Yellow
Write-Host "   - Descarga: https://www.memurai.com/" -ForegroundColor Yellow
Write-Host "   - Instala Memurai Developer (gratuito)" -ForegroundColor Yellow
Write-Host ""
Write-Host "   OPCION B - WSL2 + Redis:" -ForegroundColor Yellow
Write-Host "   - Instala WSL2: wsl --install" -ForegroundColor Yellow
Write-Host "   - En WSL: sudo apt install redis-server" -ForegroundColor Yellow
Write-Host ""

Write-Host "PROXIMOS PASOS DESPUES DE INSTALAR LA INFRAESTRUCTURA:" -ForegroundColor Cyan
Write-Host "1. cd src\backend" -ForegroundColor White
Write-Host "2. npx prisma migrate dev --name init" -ForegroundColor White
Write-Host "3. npx prisma generate" -ForegroundColor White
Write-Host "4. npm run dev" -ForegroundColor White
Write-Host ""

Write-Host "DOCUMENTACION COMPLETA:" -ForegroundColor Cyan
Write-Host "  - docs\SETUP_INFRASTRUCTURE.md" -ForegroundColor White
Write-Host ""

if ($dockerAvailable) {
    Write-Host "CONFIGURACION RAPIDA CON DOCKER:" -ForegroundColor Green
    Write-Host "  - Ejecuta: .\scripts\setup-dev.ps1" -ForegroundColor White
    Write-Host ""
}

Write-Host "Instalacion automatica completada" -ForegroundColor Green