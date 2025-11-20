# Credenciales de Usuario - MySimo

## 🔐 Credenciales de Prueba

Estas son las credenciales creadas automáticamente por el seed de la base de datos.

### 👨‍💼 Administrador

**Email:** `admin@mysimo.ec`  
**Contraseña:** `Admin123`  
**Rol:** `admin`

### 👨‍⚕️ Doctores

Se crean 5 doctores automáticamente:

| Email | Contraseña | Rol | Estado |
|-------|------------|-----|--------|
| `doctor1@mail.com` | `123456` | `doctor` | Active (Featured) |
| `doctor2@mail.com` | `123456` | `doctor` | Active (Featured) |
| `doctor3@mail.com` | `123456` | `doctor` | Active |
| `doctor4@mail.com` | `123456` | `doctor` | Active |
| `doctor5@mail.com` | `123456` | `doctor` | Active |

**Nota:** Los doctores 1 y 2 están marcados como destacados (`isFeatured: true`).

### 👤 Pacientes

Se crean 3 pacientes automáticamente:

| Email | Contraseña | Rol |
|-------|------------|-----|
| `paciente1@mail.com` | `123456` | `patient` |
| `paciente2@mail.com` | `123456` | `patient` |
| `paciente3@mail.com` | `123456` | `patient` |

## 🚀 Cómo Ejecutar el Seed

Si necesitas crear estos usuarios en tu base de datos, ejecuta:

```bash
cd backend
npm run seed
```

Esto creará:
- ✅ 1 usuario administrador
- ✅ 3 usuarios pacientes
- ✅ 5 usuarios doctores (con sus perfiles)
- ✅ 7 especialidades médicas
- ✅ 4 ciudades
- ✅ Anuncios para doctores destacados

## 📝 Notas Importantes

1. **Contraseñas**: Todas las contraseñas están hasheadas con bcrypt. Las contraseñas en texto plano mostradas arriba son las originales antes del hash.

2. **Seguridad**: ⚠️ **NO uses estas contraseñas en producción**. Son solo para desarrollo y pruebas.

3. **Nuevos Usuarios**: Puedes crear nuevos usuarios a través del endpoint de registro:
   - `POST /api/auth/register`
   - Para doctores, asegúrate de incluir los campos adicionales necesarios.

4. **Cambiar Contraseñas**: Actualmente no hay endpoint para cambiar contraseñas. Deberías implementarlo para producción.

## 🔄 Resetear Datos

Si necesitas resetear la base de datos y volver a ejecutar el seed:

```bash
cd backend
npx prisma migrate reset
npm run seed
```

**⚠️ Advertencia:** Esto eliminará todos los datos existentes.

## 📋 Resumen Rápido

```
Admin:    admin@mysimo.ec / Admin123
Doctor:   doctor1@mail.com / 123456
Paciente: paciente1@mail.com / 123456
```




