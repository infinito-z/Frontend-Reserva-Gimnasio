# Changelog

Cambios relevantes del proyecto. Sigue el formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Sin publicar]

### Agregado

- Pruebas con Vitest y CI que revisa tipos, pruebas y build.
- Cada gimnasio tiene su dirección, `/g/{identificador}`, y su nombre aparece en el encabezado.
- Páginas para gimnasio no encontrado, enlace inválido y error de conexión.

### Corregido

- El calendario mostraba los horarios del día siguiente en cada columna desde las 19:00 en Perú.

### Cambiado

- **Incompatible:** requiere el backend con rutas `/api/gyms/{gym}`.
- axios actualizado por vulnerabilidades conocidas.
- La API por defecto es el backend en Laravel, en `http://localhost:8000/api`.
