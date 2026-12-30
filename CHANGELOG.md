# Changelog

Cambios relevantes del proyecto. Sigue el formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Sin publicar]

### Agregado

- Pruebas con Vitest y CI que revisa tipos, pruebas y build.
- Cada gimnasio tiene su dirección, `/g/{identificador}`, y su nombre aparece en el encabezado.
- Páginas para gimnasio no encontrado, enlace inválido y error de conexión.
- Cuentas: entrar, registrarse, recuperar la contraseña, confirmar el correo y aceptar invitaciones. Si la sesión vence, vuelve a entrar y sigue donde estabas.
- Unirse a un gimnasio, elegir entre los propios y ver el nombre de quien entró.
- Enlace al panel del gimnasio para recepción y administración.
- Calendario de clases con instructor, espacio, cupos y lista de espera: inscribirse, esperar un cupo y cancelar.
- "Mis reservas" reúne clases y espacios por fecha, con nombres y estados legibles.
- Los socios ven si su membresía está vigente, por vencer, congelada o vencida, y los planes cuando les toca pagar.

### Corregido

- El calendario mostraba los horarios del día siguiente en cada columna desde las 19:00 en Perú.
- El calendario se desbordaba en pantallas de unos 1000 px.
- Las horas son las del gimnasio aunque el navegador esté en otra zona horaria.

### Cambiado

- **Incompatible:** requiere el backend con rutas `/api/gyms/{gym}`.
- axios actualizado por vulnerabilidades conocidas.
- La API por defecto es el backend en Laravel, en `http://localhost:8000/api`.
- **Incompatible:** las reservas son de quien entró; se retira el usuario fijo. Requiere el backend con sesiones.
- "Espacios" solo aparece para administradores.
- Los errores muestran el motivo que envía la API.
- **Incompatible:** requiere el backend con clases. El calendario carga la semana en una petición en lugar de 42.
- La reserva de un espacio completo tiene su propia pestaña. La semana empieza el lunes.
- Cancelar pide confirmación.
- **Incompatible:** requiere el backend con membresías.
