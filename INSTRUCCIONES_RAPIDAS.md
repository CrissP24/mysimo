# 🚀 Instrucciones Rápidas - Corregir Login del Admin

## ⚡ Solución Rápida

### Paso 1: Ejecutar el Seed Actualizado

```bash
cd backend
npm run seed
```

Esto actualizará las contraseñas de todos los usuarios con hashes correctos generados en tiempo de ejecución.

### Paso 2: Probar el Login

1. Ve a `http://localhost:5173/login`
2. Email: `admin@mysimo.ec`
3. Contraseña: `Admin123`
4. Haz clic en "Iniciar sesión"

## 🔍 Verificación

Después de ejecutar el seed, deberías ver en la consola:

```
✅ Hash de admin generado
✅ Admin creado/actualizado: admin@mysimo.ec / Admin123
✅ Hash de pacientes generado
✅ Pacientes creados/actualizados: paciente1@mail.com - paciente3@mail.com / 123456
✅ Hash de doctores generado
...
═══════════════════════════════════════════════════════
✅ Seed complete!

📋 Credenciales de prueba:
   👨‍💼 Admin:    admin@mysimo.ec / Admin123
   👨‍⚕️ Doctor:   doctor1@mail.com / 123456
   👤 Paciente: paciente1@mail.com / 123456
═══════════════════════════════════════════════════════
```

## 🛠️ Alternativa: Script de Corrección Rápida

Si solo quieres corregir el admin sin afectar otros usuarios:

```bash
cd backend
npm run fix-admin
```

## ✅ ¿Qué Se Corrigió?

1. **Seed actualizado:** Ahora genera los hashes en tiempo de ejecución usando bcrypt
2. **Hashes dinámicos:** Cada vez que ejecutas el seed, se generan hashes válidos
3. **Actualización forzada:** El seed actualiza las contraseñas incluso si los usuarios ya existen
4. **Verificación:** Muestra mensajes claros de lo que se está haciendo

## 🐛 Si Aún No Funciona

1. **Verifica que el backend esté corriendo:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Verifica la conexión a la base de datos:**
   - Revisa el archivo `.env` en el backend
   - Asegúrate de que `DATABASE_URL` esté configurado correctamente

3. **Revisa los logs del backend:**
   - Cuando intentas hacer login, el backend debe mostrar logs
   - Busca errores en la consola

4. **Limpia y recrea la base de datos:**
   ```bash
   cd backend
   npx prisma migrate reset
   npm run seed
   ```

## 📝 Notas

- Los hashes de bcrypt son únicos cada vez que se generan
- El mismo hash puede verificarse correctamente con `bcrypt.compare()`
- El seed ahora genera hashes válidos en cada ejecución
- Las contraseñas se actualizan incluso si los usuarios ya existen




