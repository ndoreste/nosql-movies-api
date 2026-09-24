# Proyecto 5: noSQL Movies API

API REST creada como continuación del proyecto de Movies. El proyecto completa el CRUD de películas y añade una colección de cines con la información de los cines que van a emitir las películas. También incluye una API REST opcional independiente de series para cubrir el punto extra con datos originales.

## Herramientas para ejecutar el proyecto

Este proyecto se ejecuta con **Node.js y npm**. La base de datos noSQL prevista es **MongoDB**.

Para probar los endpoints puedes usar cualquiera de estas herramientas:

- **Postman**
- **Insomnia**
- **curl** desde terminal

Las evidencias de pruebas de esta entrega están en la carpeta `docs/`:

- Capturas reales en `docs/postman-capturas/` (peticiones desde Postman y desde terminal).
- Volcado de respuestas de los endpoints en `docs/evidence/api-test-results.txt`.

Las pruebas de la entrega deben realizarse contra **MongoDB** (ver la sección "Arranque con MongoDB"). El modo memoria solo está pensado para pruebas rápidas durante el desarrollo.

## Tecnologías

- Node.js
- Express
- MongoDB
- Mongoose
- JavaScript ES Modules
- Node Test Runner
- Supertest

## Estructura principal

```text
src/
├── app.js
├── server.js
├── config/
│   └── database.js
├── controllers/
│   ├── cinema.controller.js
│   ├── movie.controller.js
│   └── series.controller.js
├── data/
│   └── initialData.js
├── middleware/
│   └── errorHandler.js
├── models/
│   ├── cinema.model.js
│   ├── movie.model.js
│   └── series.model.js
├── repositories/
│   ├── memoryStore.js
│   └── mongoStore.js
└── routes/
    ├── cinema.routes.js
    ├── movie.routes.js
    └── series.routes.js
```

## Requisitos del enunciado cubiertos

- Directorio de rutas creado.
- Rutas de películas movidas a `src/routes/movie.routes.js`.
- `GET /api/movies` del proyecto inicial.
- `GET /api/movies/:id` del proyecto inicial.
- `GET /api/movies/title/:title` del proyecto inicial.
- `GET /api/movies/genre/:genre` del proyecto inicial.
- `GET /api/movies/year/:year` del proyecto inicial. Devuelve películas con `year > año recibido`.
- Método `POST /api/movies` para crear películas.
- Método `PUT /api/movies/:id` para modificar películas.
- Método `DELETE /api/movies/:id` para eliminar películas.
- Control centralizado de errores.
- Modelo `Cinema` para cines.
- Rutas CRUD de cines.
- Relación entre cines y películas mediante referencias a `Movie`.
- Datos iniciales de películas y cines.
- Script `npm run seed` para cargar datos iniciales en MongoDB.
- Modo memoria con datos iniciales para pruebas rápidas.
- Evidencias de pruebas en `docs/postman-capturas/` (capturas) y `docs/evidence/api-test-results.txt` (respuestas).
- Colección Postman en `postman/nosql-movies-api.postman_collection.json`.
- Extra opcional: API REST independiente `/api/series` con datos propios.

## Instalación

```bash
npm install
```

Copia el archivo de ejemplo de variables de entorno:

```bash
cp .env.example .env
```

## Variables de entorno

Ejemplo de `.env`:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/nosql_movies_api
```

Variables disponibles:

- `PORT`: puerto donde arranca la API.
- `MONGODB_URI`: URL de conexión a MongoDB.
- `USE_MEMORY_STORE`: opcional. Si vale `true`, arranca con almacenamiento temporal en memoria para pruebas rápidas sin MongoDB.

## Arranque con MongoDB

Si tienes MongoDB instalado localmente, arranca el proyecto con:

```bash
npm start
```

Si prefieres levantar MongoDB con Docker Compose:

```bash
docker compose up -d mongodb
npm start
```

Comprobación de arranque:

```bash
curl http://localhost:3000/api/health
```

## Cargar datos iniciales con MongoDB

Con MongoDB disponible y `MONGODB_URI` configurado, ejecuta:

```bash
npm run seed
```

El comando borra los datos anteriores de `Movie`, `Cinema` y `Series` y carga datos iniciales limpios.

Películas cargadas:

- The Matrix — Hermanas Wachowski — 1999 — Acción
- The Matrix Reloaded — Hermanas Wachowski — 2003 — Acción
- Buscando a Nemo — Andrew Stanton — 2003 — Animación
- Buscando a Dory — Andrew Stanton — 2016 — Animación
- Interestelar — Christopher Nolan — 2014 — Ciencia ficción
- 50 primeras citas — Peter Segal — 2004 — Comedia romántica

Cines cargados en **Las Palmas de Gran Canaria**:

- Cines Prometeo Las Palmas — Avenida Mesa y López 123 — 8 salas
- Multicines Atlántico — Centro Comercial Atlántico — 10 salas
- Cine Vegueta — Calle Triana 45 — 5 salas

Los cines quedan asociados a películas mediante referencias reales a documentos `Movie`. El script primero crea las películas, recupera sus `_id` reales y después crea los cines usando esos IDs.

Para verificar después de ejecutar `npm run seed`:

```bash
curl http://localhost:3000/api/movies
curl http://localhost:3000/api/cinemas
curl http://localhost:3000/api/series
```

## Arranque rápido sin MongoDB

Para probar la API sin base de datos real:

```bash
USE_MEMORY_STORE=true PORT=3000 npm start
```

En este modo memoria, la API arranca ya con las mismas películas, cines y series iniciales. Así, `GET /api/movies`, `GET /api/cinemas` y `GET /api/series` no salen vacíos durante una prueba rápida. Los datos se pierden al detener el proceso.

Verificación en modo memoria:

```bash
curl http://localhost:3000/api/movies
curl http://localhost:3000/api/cinemas
curl http://localhost:3000/api/series
curl http://localhost:3000/api/movies/title/matrix
curl http://localhost:3000/api/movies/genre/ciencia
curl http://localhost:3000/api/movies/year/2010
```

## Endpoints de Movies

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/movies` | Lista todas las películas |
| GET | `/api/movies/:id` | Busca una película por id |
| GET | `/api/movies/title/:title` | Busca películas por título |
| GET | `/api/movies/genre/:genre` | Busca películas por género |
| GET | `/api/movies/year/:year` | Devuelve películas estrenadas después del año recibido |
| POST | `/api/movies` | Crea una película |
| PUT | `/api/movies/:id` | Modifica una película |
| DELETE | `/api/movies/:id` | Elimina una película |

### Ejemplo POST Movies

```bash
curl -X POST http://localhost:3000/api/movies \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Matrix",
    "director": "Hermanas Wachowski",
    "year": 1999,
    "genre": "Acción"
  }'
```

Body JSON:

```json
{
  "title": "The Matrix",
  "director": "Hermanas Wachowski",
  "year": 1999,
  "genre": "Acción"
}
```

### Ejemplo PUT Movies

```bash
curl -X PUT http://localhost:3000/api/movies/ID_DE_LA_PELICULA \
  -H "Content-Type: application/json" \
  -d '{
    "year": 2000,
    "genre": "Acción / Ciencia ficción"
  }'
```

Body JSON:

```json
{
  "year": 2000,
  "genre": "Acción / Ciencia ficción"
}
```

### Ejemplo búsqueda por año

```bash
curl http://localhost:3000/api/movies/year/2010
```

Devuelve películas con `year > 2010`.

## Endpoints de Cinemas

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/cinemas` | Lista todos los cines |
| GET | `/api/cinemas/:id` | Busca un cine por id |
| POST | `/api/cinemas` | Crea un cine |
| PUT | `/api/cinemas/:id` | Modifica un cine |
| DELETE | `/api/cinemas/:id` | Elimina un cine |

El modelo `Cinema` incluye una relación con películas mediante referencias a `Movie`:

```js
movies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Movie' }]
```

### Ejemplo POST Cinemas

```bash
curl -X POST http://localhost:3000/api/cinemas \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cines Prometeo Las Palmas",
    "city": "Las Palmas de Gran Canaria",
    "address": "Avenida Mesa y López 123",
    "rooms": 8,
    "movies": ["ID_DE_UNA_PELICULA"]
  }'
```

Body JSON:

```json
{
  "name": "Cines Prometeo Las Palmas",
  "city": "Las Palmas de Gran Canaria",
  "address": "Avenida Mesa y López 123",
  "rooms": 8,
  "movies": ["ID_DE_UNA_PELICULA"]
}
```

### Ejemplo PUT Cinemas

```bash
curl -X PUT http://localhost:3000/api/cinemas/ID_DEL_CINE \
  -H "Content-Type: application/json" \
  -d '{
    "rooms": 10
  }'
```

Body JSON:

```json
{
  "rooms": 10
}
```

## Pruebas automatizadas

```bash
npm test
```

Ejecuta 8 pruebas con Node Test Runner y Supertest sobre el almacenamiento en memoria, por lo que no necesitan MongoDB.

El script `npm run lint` (`node --check src/**/*.js scripts/**/*.js`) tiene limitaciones: en Windows (cmd/PowerShell) el patrón no se expande y el comando falla, y en shells POSIX `node --check` solo valida el primer fichero recibido. No debe tomarse como un linter completo.

## Pruebas con Postman, Insomnia o curl

Puedes importar la colección:

```text
postman/nosql-movies-api.postman_collection.json
```

O ejecutar los endpoints manualmente con `curl`.

Las capturas de pantalla de las pruebas (arranque del proyecto y CRUD) están en:

```text
docs/postman-capturas/
```

El volcado de respuestas de los endpoints está en:

```text
docs/evidence/api-test-results.txt
```

Esta evidencia incluye:

- `npm run seed` documentado.
- Arranque del proyecto con `GET /api/health`.
- `GET /api/movies` devolviendo películas iniciales.
- `GET /api/cinemas` devolviendo cines iniciales.
- `GET /api/movies/title/matrix`.
- `GET /api/movies/genre/ciencia`.
- `GET /api/movies/year/2010`.
- CRUD principal de `Movies`.
- CRUD principal de `Cinemas`.

## Control de errores

El proyecto incluye middleware centralizado en:

```text
src/middleware/errorHandler.js
```

Se controlan errores de validación, recursos no encontrados y errores internos. Los errores `ValidationError` y `CastError` (id con formato no válido en MongoDB) devuelven `400`, las rutas o recursos inexistentes `404` y el resto `500`.

## Seguridad

Proyecto académico pensado para ejecutarse en local. Estado actual, revisado sobre el código:

Lo que existe:

- **Configuración por entorno**: `MONGODB_URI` y `PORT` se leen de `.env` con `dotenv`. `.env` está en `.gitignore` y el repositorio solo incluye `.env.example` con una URI local sin credenciales.
- **Validación de datos con Mongoose**: campos obligatorios, `min` en `year`, `rooms`, `duration` y `seasons`, y `runValidators: true` en las actualizaciones. Los campos que no están en el esquema se descartan (modo `strict` por defecto de Mongoose).
- **Filtros construidos en el servidor**: las búsquedas por título, género y año montan el filtro en el controlador a partir de parámetros de ruta (siempre cadenas), no a partir de objetos enviados por el cliente.
- **Validación del año**: `/api/movies/year/:year` rechaza valores no enteros con `400`.
- **Búsquedas por texto literal**: `/title/:title` y `/genre/:genre` escapan los metacaracteres antes de construir el `$regex` y rechazan con `400` búsquedas de más de 100 caracteres. Una entrada como `(` o `(a+)+$` se busca como texto: ni provoca un `500` ni abre la puerta a ReDoS (cubierto por un test).
- **Errores centralizados** con respuesta JSON uniforme (`success`, `error`, `message`).
- **Dependencias**: `npm audit` sin vulnerabilidades conocidas tras aplicar `npm audit fix` (septiembre de 2026).

Mejoras pendientes:

- **Sin autenticación ni autorización**: cualquier cliente puede crear, modificar y borrar películas, cines y series.
- **CORS abierto**: `cors()` sin opciones permite peticiones desde cualquier origen (`Access-Control-Allow-Origin: *`).
- **Sin limitación de peticiones** (rate limiting) ni cabeceras de seguridad HTTP (por ejemplo, `helmet`).
- **Mensajes de error internos expuestos**: para errores `500` se devuelve `error.message` tal cual (por ejemplo, el mensaje del driver de MongoDB).
- **Validación de entrada limitada en modo memoria**: solo comprueba campos obligatorios al crear; no valida tipos ni rangos, y `PUT` no revalida.
- **MongoDB en Docker Compose sin autenticación** y con el puerto `27017` publicado en todas las interfaces del host. Adecuado solo para desarrollo local.


## Corrección aplicada: búsquedas con consultas MongoDB

Las búsquedas de películas por título, género y año ya no traen todos los documentos para filtrarlos después en JavaScript. Ahora llaman al repositorio con filtros equivalentes a consultas nativas de MongoDB:

```js
// title y genre pasan antes por literalPattern(), que escapa los metacaracteres
await store.movies.find({ title: { $regex: title, $options: 'i' } });
await store.movies.find({ genre: { $regex: genre, $options: 'i' } });
await store.movies.find({ year: { $gt: year } });
```

En MongoDB real, el repositorio ejecuta `Model.find(filter)`. En modo memoria, el repositorio simula esos filtros para mantener las pruebas automáticas sin depender de MongoDB.

## Extra opcional: API REST independiente de Series

Además de Movies y Cinemas, se añade una API REST nueva con datos originales de series.

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/series` | Lista todas las series |
| GET | `/api/series/:id` | Busca una serie por id |
| POST | `/api/series` | Crea una serie |
| PUT | `/api/series/:id` | Modifica una serie |
| DELETE | `/api/series/:id` | Elimina una serie |

Ejemplo POST Series:

```bash
curl -X POST http://localhost:3000/api/series \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Dark",
    "creator": "Baran bo Odar y Jantje Friese",
    "seasons": 3,
    "genre": "Ciencia ficción",
    "platform": "Netflix"
  }'
```

## Licencia

Distribuido bajo licencia MIT. Consulta el fichero [LICENSE](LICENSE).
