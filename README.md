# Casa de Cambio Digital - API REST

API REST para una casa de cambio digital que permite a los usuarios realizar solicitudes de compra y venta de dólares utilizando tasas de cambio administradas por administradores del sistema.

## Características

- **Autenticación JWT**: Registro e inicio de sesión seguro
- **Gestión de tasas de cambio**: Solo administradores pueden crear/actualizar tasas
- **Solicitudes de cambio**: Los usuarios pueden crear, listar, ver y eliminar sus solicitudes
- **Cálculo automático**: El sistema calcula automáticamente el monto a recibir
- **Arquitectura hexagonal**: Separación clara de responsabilidades
- **Principios SOLID**: Código mantenible y extensible
- **Pruebas unitarias**: Cobertura de pruebas para servicios críticos

## Tecnologías

- **Node.js** con Express
- **MongoDB** con Mongoose
- **JWT** para autenticación
- **Jest** para pruebas
- **Docker** para containerización
- **Nodemailer** para envío de correos

## Estructura del Proyecto

```
src/
├── domain/               # Lógica de negocio
│   ├── entities/         # Modelos de datos
│   ├── repositories/     # Interfaces de repositorios
│   └── services/         # Servicios de dominio
├── infrastructure/       # Implementaciones técnicas
│   ├── controllers/      # Controladores REST
│   ├── middleware/       # Middleware personalizado
│   ├── routes/          # Definición de rutas
│   └── database/        # Configuración de BD
├── tests/               # Pruebas
│   ├── unit/           # Pruebas unitarias
│   └── integration/    # Pruebas de integración
└── config/             # Configuración
```

## Instalación y Ejecución

### Prerrequisitos

- Docker y Docker Compose instalados
- Git

### Pasos para ejecutar desde cero

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd casa-cambio-api
   ```

2. **Configurar variables de entorno**
   ```bash
   cp env.example .env
   ```
   
   Editar el archivo `.env` con tus configuraciones:
   ```env
   NODE_ENV=development
   PORT=3000
   MONGODB_URI=mongodb://admin:password123@localhost:27017/casa_cambio?authSource=admin
   JWT_SECRET=your-super-secret-jwt-key-change-in-production
   JWT_EXPIRES_IN=24h
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EXTERNAL_API_URL=https://api.test.cambioseguro.com/api/v1.1/config/rates
   ```

3. **Ejecutar con Docker Compose**
   ```bash
   docker-compose up --build
   ```

4. **Verificar que la aplicación esté funcionando**
   ```bash
   curl http://localhost:3000/health
   ```

La aplicación estará disponible en `http://localhost:3000`

## API Endpoints

### Autenticación

- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión

### Exchange (Requiere autenticación)

- `POST /api/exchange/requests` - Crear solicitud de cambio
- `GET /api/exchange/requests` - Listar solicitudes del usuario (paginado)
- `GET /api/exchange/requests/:id` - Ver detalle de solicitud
- `DELETE /api/exchange/requests/:id` - Eliminar solicitud

### Admin (Requiere autenticación y rol admin)

- `GET /api/admin/rates/current` - Obtener tasas actuales del API externo
- `GET /api/admin/rates` - Listar todas las tasas (paginado)
- `POST /api/admin/rates` - Crear nueva tasa de cambio
- `PUT /api/admin/rates/:id` - Actualizar tasa de cambio
- `DELETE /api/admin/rates/:id` - Eliminar tasa de cambio

## Ejemplos de Uso

### 1. Registro de usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "password123"
  }'
```

### 2. Inicio de sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@example.com",
    "password": "password123"
  }'
```

### 3. Crear solicitud de cambio
```bash
curl -X POST http://localhost:3000/api/exchange/requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "tipo_de_cambio": "compra",
    "monto_enviar": 100
  }'
```

### 4. Listar solicitudes
```bash
curl -X GET http://localhost:3000/api/exchange/requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Pruebas

### Ejecutar todas las pruebas
```bash
docker-compose exec app npm test
```

### Ejecutar pruebas con cobertura
```bash
docker-compose exec app npm run test:coverage
```

### Ejecutar pruebas en modo watch
```bash
docker-compose exec app npm run test:watch
```

## Usuario Administrador por Defecto

Se crea automáticamente un usuario administrador:
- **Email**: admin@casa-cambio.com
- **Password**: admin123

## Cálculo de Montos

- **Compra**: `monto_recibir = monto_enviar * purchase_price`
- **Venta**: `monto_recibir = monto_enviar / sale_price`

## Base de Datos

La aplicación utiliza MongoDB con las siguientes colecciones:
- `users` - Usuarios del sistema
- `exchange_rates` - Tasas de cambio (solo una activa a la vez)
- `exchange_requests` - Solicitudes de cambio de usuarios

## Monitoreo

- **Health Check**: `GET /health`
- **Logs**: Disponibles en los contenedores Docker

## Desarrollo

### Ejecutar en modo desarrollo
```bash
# Instalar dependencias
npm install

# Ejecutar MongoDB
docker-compose up mongodb

# Ejecutar aplicación en modo desarrollo
npm run dev
```

### Estructura de commits
- `feat:` Nueva funcionalidad
- `fix:` Corrección de bugs
- `test:` Pruebas
- `docs:` Documentación
- `refactor:` Refactorización

## Licencia

MIT


