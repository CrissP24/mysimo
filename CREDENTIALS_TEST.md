# 🔐 Credenciales de Prueba - MySimo

## ✅ Credenciales Actualizadas

He actualizado los hashes de contraseñas en el seed para que funcionen correctamente.

### 👨‍💼 Administrador
- **Email:** `admin@mysimo.ec`
- **Contraseña:** `Admin123`
- **Rol:** `admin`

### 👨‍⚕️ Doctores (5 disponibles)
- **Email:** `doctor1@mail.com` hasta `doctor5@mail.com`
- **Contraseña:** `123456` (todos)
- **Rol:** `doctor`

### 👤 Pacientes (3 disponibles)
- **Email:** `paciente1@mail.com`, `paciente2@mail.com`, `paciente3@mail.com`
- **Contraseña:** `123456` (todos)
- **Rol:** `patient`

## 🚀 Pasos para Probar el Login

1. **Ejecutar el seed actualizado:**
   ```bash
   cd backend
   npm run seed
   ```
   
   Esto actualizará las contraseñas de los usuarios existentes con los hashes correctos.

2. **Iniciar el backend:**
   ```bash
   cd backend
   npm run dev
   ```

3. **Iniciar el frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

4. **Acceder al login:**
   - Ve a `http://localhost:5173/login`
   - El formulario ya tiene `admin@mysimo.ec` precargado
   - Ingresa la contraseña `Admin123`
   - Haz clic en "Iniciar sesión"

5. **Probar con diferentes roles:**
   - **Admin:** `admin@mysimo.ec` / `Admin123`
   - **Doctor:** `doctor1@mail.com` / `123456`
   - **Paciente:** `paciente1@mail.com` / `123456`

## 🔍 Verificación

Si el login no funciona:

1. **Verificar que el seed se ejecutó correctamente:**
   - Revisa la consola del backend al ejecutar `npm run seed`
   - Debe mostrar "Seed complete ✅"

2. **Verificar que el backend está corriendo:**
   - Debe estar en `http://localhost:4000` (o el puerto configurado)
   - Puedes probar: `http://localhost:4000/api/health`

3. **Verificar la conexión a la base de datos:**
   - Asegúrate de que `DATABASE_URL` esté configurado correctamente en `.env`

4. **Revisar la consola del navegador:**
   - Abre las herramientas de desarrollador (F12)
   - Ve a la pestaña "Console" para ver errores
   - Ve a la pestaña "Network" para ver las peticiones HTTP

## 📝 Notas

- El formulario de login ahora muestra las credenciales de prueba en un desplegable
- El email `admin@mysimo.ec` está precargado para facilitar las pruebas
- Todos los usuarios pueden iniciar sesión desde el mismo formulario
- El dashboard mostrará la vista correspondiente según el rol del usuario

## 🛠️ Solución de Problemas

Si sigues teniendo problemas:

1. **Limpiar la base de datos y volver a ejecutar el seed:**
   ```bash
   cd backend
   npx prisma migrate reset
   npm run seed
   ```

2. **Verificar los hashes de contraseña:**
   - Los hashes deben coincidir con los generados por bcrypt
   - Los hashes en el seed están actualizados

3. **Verificar el servicio de autenticación:**
   - El backend debe estar usando `AuthService.login()`
   - Revisa los logs del backend al intentar iniciar sesión




