# Backend MySimo - Documentación

## Estructura del Proyecto

El backend está organizado siguiendo una arquitectura en capas con separación de responsabilidades:

```
backend/
├── controllers/      # Controladores HTTP (manejan requests/responses)
├── services/         # Lógica de negocio (reglas de negocio, validaciones)
├── routes/          # Definición de rutas API
├── middleware/      # Middlewares (autenticación, autorización)
├── utils/           # Utilidades (respuestas, validaciones, errores)
├── prisma/          # Schema y migraciones de base de datos
└── src/             # Punto de entrada (server.js)
```

## Arquitectura

### Capa de Servicios (`services/`)

Contiene toda la lógica de negocio del backend. Los servicios son clases estáticas que encapsulan operaciones relacionadas:

- **AuthService**: Autenticación, registro, verificación de tokens
- **DoctorService**: CRUD de doctores, búsquedas, filtros
- **AppointmentService**: Gestión de citas médicas
- **MetaService**: Especialidades, ciudades y otros metadatos

**Principio**: Los servicios NO conocen HTTP, solo lógica de negocio.

### Capa de Controladores (`controllers/`)

Los controladores manejan las requests HTTP y delegan la lógica a los servicios:

- Reciben `req` y `res` de Express
- Validan que los datos lleguen correctamente
- Llaman a los servicios correspondientes
- Formatean las respuestas usando `utils/response.js`
- Manejan errores y los convierten a respuestas HTTP

**Principio**: Los controladores son delgados, solo orquestan.

### Utilidades (`utils/`)

- **response.js**: Funciones para formatear respuestas consistentes
- **validation.js**: Funciones de validación reutilizables
- **errors.js**: Clases de error personalizadas (AppError, ValidationError, etc.)

### Middleware (`middleware/`)

- **authMiddleware.js**: Verifica tokens JWT y agrega `req.user`
- **requireRoleOrOwner**: Valida roles de usuario
- **isDoctorOwner**: Verifica propiedad de recursos

## Formato de Respuestas API

Todas las respuestas siguen un formato consistente:

### Respuesta Exitosa
```json
{
  "success": true,
  "data": { ... },
  "message": "Mensaje opcional",
  "meta": {
    "pagination": { ... }
  }
}
```

### Respuesta de Error
```json
{
  "success": false,
  "error": "Mensaje de error",
  "code": "ERROR_CODE",
  "errors": [ ... ]
}
```

## Servicios Disponibles

### AuthService

```javascript
// Registrar usuario
await AuthService.register({
  email: 'user@example.com',
  password: 'password123',
  name: 'John Doe',
  role: 'patient' // o 'doctor'
})

// Iniciar sesión
await AuthService.login('user@example.com', 'password123')

// Verificar token
AuthService.verifyToken(token)
```

### DoctorService

```javascript
// Listar doctores con filtros
await DoctorService.listDoctors({
  q: 'nombre',
  specialty: 'Cardiología',
  city: 'Quito',
  featured: 'true',
  page: 1,
  limit: 20
})

// Obtener doctor por ID
await DoctorService.getDoctorById(id)

// Crear doctor
await DoctorService.createDoctor(data, userId)

// Actualizar doctor
await DoctorService.updateDoctor(id, data, userId, userRole)
```

### AppointmentService

```javascript
// Crear cita
await AppointmentService.createAppointment({
  doctor_id: 'uuid',
  date_time: '2024-01-01T10:00:00Z',
  notes: 'Notas opcionales'
}, patientId)

// Obtener mis citas
await AppointmentService.getMyAppointments(userId, userRole)

// Obtener cita por ID
await AppointmentService.getAppointmentById(id, userId, userRole)

// Actualizar estado de cita
await AppointmentService.updateAppointmentStatus(id, 'confirmed', userId, userRole)
```

### MetaService

```javascript
// Obtener especialidades
await MetaService.getSpecialties()

// Obtener ciudades
await MetaService.getCities()
```

## Manejo de Errores

El backend usa clases de error personalizadas:

- **ValidationError** (400): Errores de validación
- **UnauthorizedError** (401): No autenticado
- **ForbiddenError** (403): Sin permisos
- **NotFoundError** (404): Recurso no encontrado
- **ConflictError** (409): Conflicto (ej: email duplicado)
- **AppError** (500): Error genérico del servidor

Los controladores capturan estos errores y los convierten a respuestas HTTP apropiadas.

## Endpoints API

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Doctores
- `GET /api/doctors` - Listar doctores (con filtros)
- `GET /api/doctors/:id` - Obtener doctor por ID
- `POST /api/doctors` - Crear doctor (requiere auth, admin)
- `PUT /api/doctors/:id` - Actualizar doctor (requiere auth, owner o admin)

### Citas
- `POST /api/appointments` - Crear cita (requiere auth)
- `GET /api/appointments/me` - Mis citas (requiere auth)
- `GET /api/appointments/:id` - Obtener cita por ID (requiere auth)
- `PATCH /api/appointments/:id/status` - Actualizar estado (requiere auth)

### Metadatos
- `GET /api/specialties` - Listar especialidades
- `GET /api/cities` - Listar ciudades

## Variables de Entorno

```env
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...
JWT_SECRET=tu_secret_key
PORT=4000
```

## Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Ejecutar migraciones
npm run prisma migrate dev

# Seed de base de datos
npm run seed
```

## Buenas Prácticas

1. **Siempre usar servicios**: No poner lógica de negocio en controladores
2. **Validar en servicios**: Las validaciones van en la capa de servicios
3. **Usar clases de error**: Lanzar errores apropiados desde servicios
4. **Formato consistente**: Usar `successResponse` y `errorResponse`
5. **Manejo de errores**: Los controladores deben capturar y formatear errores
6. **Documentación**: Comentar funciones públicas de servicios




