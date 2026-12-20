# POM Living | Calidad & Operaciones

Web app para los equipos de limpieza y operaciones de POM Living: plan del día y de la semana, tarjeta de servicio, checklist por espacio con foto revisada por IA, reportes de mantenimiento y faltantes, y pago semanal.

- Se abre desde el navegador (celular o computadora). No hay que instalar nada.
- Funciona sin señal: lo capturado se guarda en el teléfono y se envía al volver la conexión.
- Backend: webhooks de n8n (ver prompts v1–v4) sobre Google Sheets y Drive de POM.

## Configuración
`config.js`:
- `DEMO: true` → datos de ejemplo, no llama a ningún servidor.
- `DEMO: false` → usa los webhooks de `API_BASE`.

El código no contiene claves: cada persona entra con un código que recibe en su correo y obtiene un token de sesión.

## Publicar una versión nueva
Antes de cada `git push` con cambios en la app, subir la versión en los tres lugares a la vez:

```sh
sh bump-version.sh 14   # el número siguiente
```

Los teléfonos que tengan la app abierta la toman solos al volver a la app, en una pantalla segura (Hoy, Semana, Indicadores…), nunca en medio de un checklist o formulario. No hace falta pedir que recarguen.
