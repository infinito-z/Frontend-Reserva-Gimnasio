# Sistema de Reservas (Frontend) — Vue 3 + Vite

Este proyecto es el **frontend** del sistema de reservas: una interfaz para consultar horarios, crear reservas y revisar información de espacios, consumiendo la API del backend.

## Stack

- Vue 3
- Vite
- Pinia
- Vue Router
- Axios
- Tailwind CSS

## Requisitos

- Node.js (según `package.json`): `^20.19.0 || >=22.12.0`
- npm

## Configuración de la API

El cliente HTTP usa la variable de entorno:

- `VITE_API_BASE_URL`

Si no la defines, el proyecto usa por defecto: `http://localhost:8000/api`.

El backend es [Backend-Reserva-Gimnasio-Laravel](https://github.com/infinito-z/Backend-Reserva-Gimnasio-Laravel).

Recomendado: crea un archivo `.env.local` en la raíz del proyecto:

```bash
VITE_API_BASE_URL=http://localhost:8000/api
```

## Ejecutar en local

```bash
npm install
npm run dev
```

## Gimnasios

Cada gimnasio tiene su propia dirección: `/g/{identificador}`. Con los datos de ejemplo del backend:

- `http://localhost:5173/g/gimnasio-central`
- `http://localhost:5173/g/gimnasio-norte`

Hay que entrar con una cuenta. El README del backend lista las de ejemplo, una por rol.

Los repositorios HTTP arman sus rutas con `gymPath()`, que usa el gimnasio de la dirección.

## Calendario

La semana completa llega en una petición, `GET /schedule`: clases, inscripciones propias, espacios y cuándo están ocupados. `scheduleStore` la guarda y la usan dos vistas:

- **Clases:** inscribirse, unirse a la lista de espera o cancelar.
- **Reservar un espacio:** el espacio completo, por una hora.

Las fechas se muestran en la zona horaria del gimnasio, no en la del navegador. Usa siempre `presentation/utils/gymTime.ts` para darles formato.

## Membresías

Un socio ve si su membresía está vigente, congelada o vencida, y los planes a la venta cuando le toca pagar. El pago se registra en recepción, desde el panel del backend. `domain/membership.ts` decide qué mostrar; si se puede reservar lo decide siempre la API.

## Scripts disponibles

- `npm run dev` — desarrollo (hot reload)
- `npm run build` — build de producción
- `npm run preview` — levantar una previsualización del build
- `npm run type-check` — revisar los tipos
- `npm test` — ejecutar las pruebas

## Qué valida la pantalla principal

La UI muestra un indicador “API: OK/Error” consultando `GET /health` del backend (a partir de la URL base configurada).

## Estructura del código

Dentro de `src/`:

- `domain/` — modelos y contratos
- `application/` — casos de uso / lógica de aplicación
- `infrastructure/` — adaptadores (Axios, repositorios HTTP)
- `presentation/` — vistas, componentes y stores
