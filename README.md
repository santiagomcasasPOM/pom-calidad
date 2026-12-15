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
