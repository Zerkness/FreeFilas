# Script de verificacion del estado de configuracion - FreeFilas
# Este script verifica que componentes estan instalados y funcionando

Write-Host "=== VERIFICACION DEL ESTADO DE CONFIGURACION - FREEFILAS ===" -ForegroundColor Green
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

# Funcion para verificar si un puerto esta en uso
function Test-Port {
    param([int]$Port)
    try {
        $connection = Test-NetConnection -ComputerName "localhost" -Port $Port -InformationLevel Quiet -WarningAction SilentlyContinue
        return $connection
    }
    catch {
        return $false
    }
}

# Verificar Node.js
Write-Host "1. Node.js:" -ForegroundColor Yellow
if (Test-Command "node") {
    $nodeVersion = node --version
    Write-Host "   OK: $nodeVersion" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: No instalado" -ForegroundColor Red
}

# Verificar npm
Write-Host "2. npm:" -ForegroundColor Yellow
if (Test-Command "npm") {
    $npmVersion = npm --version
    Write-Host "   OK: v$npmVersion" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: No disponible" -ForegroundColor Red
}

# Verificar Docker
Write-Host "3. Docker:" -ForegroundColor Yellow
if (Test-Command "docker") {
    try {
        $dockerVersion = docker --version
        Write-Host "   OK: $dockerVersion" -ForegroundColor Green
        
        # Verificar si Docker esta ejecutandose
        $dockerInfo = docker info 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   OK: Docker daemon ejecutandose" -ForegroundColor Green
        }
        else {
            Write-Host "   ADVERTENCIA: Docker instalado pero daemon no ejecutandose" -ForegroundColor Yellow
        }
    }
    catch {
        Write-Host "   ERROR: Docker instalado pero no funciona" -ForegroundColor Red
    }
}
else {
    Write-Host "   INFO: No instalado" -ForegroundColor Blue
}

# Verificar PostgreSQL
Write-Host "4. PostgreSQL:" -ForegroundColor Yellow
if (Test-Port 5432) {
    Write-Host "   OK: Servicio ejecutandose en puerto 5432" -ForegroundColor Green
}
else {
    Write-Host "   INFO: No detectado en puerto 5432" -ForegroundColor Blue
}

# Verificar Redis
Write-Host "5. Redis:" -ForegroundColor Yellow
if (Test-Port 6379) {
    Write-Host "   OK: Servicio ejecutandose en puerto 6379" -ForegroundColor Green
}
else {
    Write-Host "   INFO: No detectado en puerto 6379" -ForegroundColor Blue
}

# Verificar dependencias del proyecto
Write-Host "6. Dependencias del proyecto:" -ForegroundColor Yellow

# Verificar node_modules principal
if (Test-Path "node_modules") {
    Write-Host "   OK: Dependencias principales instaladas" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: Dependencias principales no instaladas" -ForegroundColor Red
}

# Verificar node_modules del backend
if (Test-Path "src\backend\node_modules") {
    Write-Host "   OK: Dependencias del backend instaladas" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: Dependencias del backend no instaladas" -ForegroundColor Red
}

# Verificar node_modules del frontend
if (Test-Path "src\frontend\node_modules") {
    Write-Host "   OK: Dependencias del frontend instaladas" -ForegroundColor Green
}
else {
    Write-Host "   ERROR: Dependencias del frontend no instaladas" -ForegroundColor Red
}

# Verificar archivo .env
Write-Host "7. Configuracion:" -ForegroundColor Yellow
if (Test-Path "src\backend\.env") {
    Write-Host "   OK: Archivo .env existe" -ForegroundColor Green
    
    # Verificar variables criticas
    $envContent = Get-Content "src\backend\.env" -Raw
    if ($envContent -match "DATABASE_URL=.*postgresql") {
        Write-Host "   OK: DATABASE_URL configurado" -ForegroundColor Green
    }
    else {
        Write-Host "   ADVERTENCIA: DATABASE_URL no configurado correctamente" -ForegroundColor Yellow
    }
    
    if ($envContent -match "JWT_SECRET=.{32,}") {
        Write-Host "   OK: JWT_SECRET configurado" -ForegroundColor Green
    }
    else {
        Write-Host "   ADVERTENCIA: JWT_SECRET no configurado o muy corto" -ForegroundColor Yellow
    }
}
else {
    Write-Host "   ERROR: Archivo .env no existe" -ForegroundColor Red
}

# Verificar Prisma
Write-Host "8. Prisma:" -ForegroundColor Yellow
if (Test-Path "src\backend\prisma\schema.prisma") {
    Write-Host "   OK: Schema de Prisma existe" -ForegroundColor Green
    
    # Verificar si el cliente esta generado
    if (Test-Path "src\backend\node_modules\.prisma\client") {
        Write-Host "   OK: Cliente de Prisma generado" -ForegroundColor Green
    }
    else {
        Write-Host "   INFO: Cliente de Prisma no generado (ejecuta: npx prisma generate)" -ForegroundColor Blue
    }
}
else {
    Write-Host "   ERROR: Schema de Prisma no encontrado" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== RESUMEN DEL ESTADO ===" -ForegroundColor Green
Write-Host ""

# Determinar el estado general
$readyForDev = $true
$missingComponents = @()

if (-not (Test-Command "node")) {
    $readyForDev = $false
    $missingComponents += "Node.js"
}

if (-not (Test-Path "src\backend\node_modules")) {
    $readyForDev = $false
    $missingComponents += "Dependencias del backend"
}

if (-not (Test-Path "src\backend\.env")) {
    $readyForDev = $false
    $missingComponents += "Archivo .env"
}

if (-not (Test-Port 5432)) {
    $readyForDev = $false
    $missingComponents += "PostgreSQL"
}

if (-not (Test-Port 6379)) {
    $readyForDev = $false
    $missingComponents += "Redis"
}

if ($readyForDev) {
    Write-Host "ESTADO: LISTO PARA DESARROLLO" -ForegroundColor Green
    Write-Host ""
    Write-Host "Puedes ejecutar:" -ForegroundColor Cyan
    Write-Host "  cd src\backend" -ForegroundColor White
    Write-Host "  npx prisma migrate dev --name init" -ForegroundColor White
    Write-Host "  npx prisma generate" -ForegroundColor White
    Write-Host "  npm run dev" -ForegroundColor White
}
else {
    Write-Host "ESTADO: CONFIGURACION INCOMPLETA" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Componentes faltantes:" -ForegroundColor Red
    foreach ($component in $missingComponents) {
        Write-Host "  - $component" -ForegroundColor Red
    }
    Write-Host ""
    Write-Host "Acciones recomendadas:" -ForegroundColor Cyan
    
    if ($missingComponents -contains "PostgreSQL" -or $missingComponents -contains "Redis") {
        if (Test-Command "docker") {
            Write-Host "  1. Ejecutar: .\scripts\setup-dev.ps1" -ForegroundColor White
        }
        else {
            Write-Host "  1. Instalar Docker Desktop y ejecutar: .\scripts\setup-dev.ps1" -ForegroundColor White
            Write-Host "     O instalar PostgreSQL y Redis manualmente" -ForegroundColor White
        }
    }
    
    if ($missingComponents -contains "Dependencias del backend") {
        Write-Host "  2. Ejecutar: .\scripts\install-dependencies.ps1" -ForegroundColor White
    }
    
    if ($missingComponents -contains "Archivo .env") {
        Write-Host "  3. Copiar .env.example a .env y configurar" -ForegroundColor White
    }
}

Write-Host ""
Write-Host "Para mas informacion: docs\SETUP_INFRASTRUCTURE.md" -ForegroundColor Blue