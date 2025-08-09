# Script de configuracion rapida para FreeFilas - Desarrollo
# Este script automatiza la configuracion del entorno de desarrollo

Write-Host "Configurando entorno de desarrollo de FreeFilas..." -ForegroundColor Green

# Verificar si Docker esta instalado
function Test-Docker {
    try {
        docker --version | Out-Null
        return $true
    }
    catch {
        return $false
    }
}

# Verificar si Docker Compose esta disponible
function Test-DockerCompose {
    try {
        docker-compose --version | Out-Null
        return $true
    }
    catch {
        try {
            docker compose version | Out-Null
            return $true
        }
        catch {
            return $false
        }
    }
}

# Funcion para ejecutar Docker Compose
function Invoke-DockerCompose {
    param([string]$Command)
    
    if (Test-Path "docker-compose.exe") {
        & docker-compose $Command
    }
    else {
        & docker compose $Command
    }
}

# Verificar prerrequisitos
Write-Host "Verificando prerrequisitos..." -ForegroundColor Yellow

if (-not (Test-Docker)) {
    Write-Host "ERROR: Docker no esta instalado o no esta en el PATH" -ForegroundColor Red
    Write-Host "   Instala Docker Desktop desde: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

if (-not (Test-DockerCompose)) {
    Write-Host "ERROR: Docker Compose no esta disponible" -ForegroundColor Red
    exit 1
}

Write-Host "OK: Docker y Docker Compose estan disponibles" -ForegroundColor Green

# Verificar si los contenedores ya estan ejecutandose
Write-Host "Verificando contenedores existentes..." -ForegroundColor Yellow

$existingContainers = docker ps --filter "name=freefilas" --format "table {{.Names}}"
if ($existingContainers -match "freefilas") {
    Write-Host "ADVERTENCIA: Contenedores de FreeFilas ya estan ejecutandose:" -ForegroundColor Yellow
    docker ps --filter "name=freefilas" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    
    $response = Read-Host "Deseas detener y recrear los contenedores? (y/N)"
    if ($response -eq "y" -or $response -eq "Y") {
        Write-Host "Deteniendo contenedores existentes..." -ForegroundColor Yellow
        Invoke-DockerCompose "-f docker-compose.dev.yml down"
    }
    else {
        Write-Host "INFO: Manteniendo contenedores existentes" -ForegroundColor Blue
        exit 0
    }
}

# Iniciar servicios de infraestructura
Write-Host "Iniciando servicios de infraestructura..." -ForegroundColor Green

try {
    Invoke-DockerCompose "-f docker-compose.dev.yml up -d postgres redis"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK: Servicios iniciados correctamente" -ForegroundColor Green
    }
    else {
        throw "Error al iniciar servicios"
    }
}
catch {
    Write-Host "ERROR: Error al iniciar los servicios: $_" -ForegroundColor Red
    exit 1
}

# Esperar a que los servicios esten listos
Write-Host "Esperando a que los servicios esten listos..." -ForegroundColor Yellow

$maxAttempts = 30
$attempt = 0

do {
    $attempt++
    Start-Sleep -Seconds 2
    
    $postgresReady = docker exec freefilas-postgres pg_isready -U postgres 2>$null
    $redisReady = docker exec freefilas-redis redis-cli ping 2>$null
    
    if ($postgresReady -match "accepting connections" -and $redisReady -match "PONG") {
        Write-Host "OK: Todos los servicios estan listos" -ForegroundColor Green
        break
    }
    
    Write-Host "   Intento $attempt/$maxAttempts - Esperando..." -ForegroundColor Gray
    
} while ($attempt -lt $maxAttempts)

if ($attempt -eq $maxAttempts) {
    Write-Host "ERROR: Los servicios no estuvieron listos en el tiempo esperado" -ForegroundColor Red
    Write-Host "   Verifica los logs: docker-compose -f docker-compose.dev.yml logs" -ForegroundColor Yellow
    exit 1
}

# Verificar archivo .env
Write-Host "Verificando configuracion..." -ForegroundColor Yellow

$envPath = "src\backend\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "ADVERTENCIA: Archivo .env no encontrado, copiando desde .env.example" -ForegroundColor Yellow
    Copy-Item "src\backend\.env.example" $envPath
    Write-Host "OK: Archivo .env creado" -ForegroundColor Green
}
else {
    Write-Host "OK: Archivo .env existe" -ForegroundColor Green
}

# Mostrar informacion de conexion
Write-Host "`nConfiguracion completada" -ForegroundColor Green
Write-Host "`nServicios disponibles:" -ForegroundColor Cyan
Write-Host "   PostgreSQL: localhost:5432" -ForegroundColor White
Write-Host "     Usuario: postgres" -ForegroundColor Gray
Write-Host "     Password: password" -ForegroundColor Gray
Write-Host "     Base de datos: freefilas_dev" -ForegroundColor Gray
Write-Host "`n   Redis: localhost:6379" -ForegroundColor White
Write-Host "`nHerramientas de administracion (opcionales):" -ForegroundColor Cyan
Write-Host "   Para iniciar pgAdmin: docker-compose -f docker-compose.dev.yml up -d pgadmin" -ForegroundColor Gray
Write-Host "   Luego visita: http://localhost:8080" -ForegroundColor Gray
Write-Host "   Para iniciar Redis Commander: docker-compose -f docker-compose.dev.yml up -d redis-commander" -ForegroundColor Gray
Write-Host "   Luego visita: http://localhost:8081" -ForegroundColor Gray

Write-Host "`nProximos pasos:" -ForegroundColor Cyan
Write-Host "   1. cd src\backend" -ForegroundColor White
Write-Host "   2. npm install" -ForegroundColor White
Write-Host "   3. npx prisma migrate dev --name init" -ForegroundColor White
Write-Host "   4. npx prisma generate" -ForegroundColor White
Write-Host "   5. npm run dev" -ForegroundColor White

Write-Host "`nPara detener los servicios:" -ForegroundColor Cyan
Write-Host "   docker-compose -f docker-compose.dev.yml down" -ForegroundColor White

Write-Host "`nListo para desarrollar" -ForegroundColor Green