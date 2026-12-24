# Publicación segura: astrolunia.com

## Regla principal
`astrolunia.com` es el dominio propio del proyecto. Al conectarlo se modifican solo los registros web de `@` y `www`. No tocar MX, SPF, DKIM, DMARC, ni cambiar nameservers, Workers o reglas globales.

## Preparación
1. Verificar Node.js 20.9+ y correr `npm ci` (si existe package-lock) o `npm install`.
2. Correr `npm run check` y abrir `http://localhost:3000` con `npm run dev`.
3. Crear repositorio PRIVADO `astrolunia` en `richcoinar`; no subir archivos `.env`.
4. Importar el repositorio en un NUEVO proyecto de Vercel. Probar el dominio provisional `*.vercel.app`.

## Conexión de dominio
5. Vercel → Proyecto Astrolunia → Settings → Domains → Add → `astrolunia.com`.
6. Obtener los registros exactos mostrados por Vercel. Si solicita TXT de validación, tomar también sus datos exactos.
7. Abrir la zona DNS de `astrolunia.com` donde esté administrada. Exportarla y anotar los registros actuales de `@` y `www`.
8. Configurar `@` y `www` con los valores exactos que indique el alojamiento (en Cloudflare, `DNS only`). Redirigir `www.astrolunia.com` a `astrolunia.com`: el asistente IA solo acepta el origen de `NEXT_PUBLIC_SITE_ORIGIN`. Agregar TXT únicamente si se solicita.
9. Esperar confirmación de DNS y certificado SSL en Vercel.

## Validación
- `nslookup astrolunia.com 1.1.1.1`
- `curl.exe -I https://astrolunia.com`
- Probar `astrolunia.com`, la redirección de `www` y, si el dominio tiene correo, una cuenta real.
- Probar PWA desde Chrome/Edge y Safari en iOS: manifiesto, instalación y pantalla offline.
- Confirmar que no hay secretos visibles en el frontend.

## Reversión
Restaurar los valores anotados de `@` y `www`, y eliminar el TXT de validación si no lo usa otra aplicación. No tocar otros registros.

## Antes de lanzamiento público
- Quitar `robots.noindex` únicamente después de revisar legal, contenido, SEO, seguridad y calidad.
- Agregar textos jurídicos definitivos y políticas de privacidad con profesional competente.
- Integrar Supabase Auth y RLS en el proyecto bdhwkvlpnixfamsvjfco; no incorporar datos de nacimiento a una cuenta sin consentimiento y política definida.
- Integrar motor astronómico **con licencia comercial apropiada**; no mostrar carta natal inventada.
- Configurar dominios, facturación y entorno productivo de API con límites por usuario.
