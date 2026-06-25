import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'evidence', 'api-test-results.txt');

async function call(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, json: await res.json() };
}

function section(out, title, endpoint, payload) {
  out.push(`## ${title}`);
  out.push(`Comando/endpoint: ${endpoint}`);
  out.push('Respuesta:');
  out.push(JSON.stringify(payload, null, 2));
  out.push('');
}

async function main() {
  const out = [];
  out.push('EVIDENCIA DE RESPUESTAS DE LOS ENDPOINTS - PROYECTO 5 noSQL');
  out.push('=======================================================');
  out.push(`Base URL usada: ${BASE}`);
  out.push('Volcado de las respuestas de la API con el servidor conectado a MongoDB.');
  out.push('Las capturas de pantalla de Postman/terminal estan en docs/postman-capturas/.');
  out.push('');

  const health = await call('GET', '/api/health');
  section(out, 'Arranque del proyecto (health check)', 'GET /api/health', health.json);
  section(out, 'Peliculas iniciales', 'GET /api/movies', (await call('GET', '/api/movies')).json);
  section(out, 'Cines iniciales', 'GET /api/cinemas', (await call('GET', '/api/cinemas')).json);
  section(out, 'Buscar peliculas por titulo matrix', 'GET /api/movies/title/matrix', (await call('GET', '/api/movies/title/matrix')).json);
  section(out, 'Buscar peliculas por genero ciencia', 'GET /api/movies/genre/ciencia', (await call('GET', '/api/movies/genre/ciencia')).json);
  section(out, 'Buscar peliculas posteriores a 2010', 'GET /api/movies/year/2010', (await call('GET', '/api/movies/year/2010')).json);

  const created = await call('POST', '/api/movies', { title: 'Prueba Seed', director: 'Equipo QA', year: 2026, genre: 'Pruebas' });
  section(out, 'Crear pelicula de prueba', 'POST /api/movies', created.json);
  const movieId = created.json?.data?.id;

  section(out, 'Modificar pelicula de prueba', 'PUT /api/movies/:id', (await call('PUT', `/api/movies/${movieId}`, { title: 'Prueba Seed', director: 'Equipo QA', year: 2026, genre: 'Pruebas actualizadas' })).json);

  const cinema = await call('POST', '/api/cinemas', { name: 'Cine QA', city: 'Las Palmas de Gran Canaria', address: 'Calle de prueba 1', rooms: 2, movies: movieId ? [movieId] : [] });
  section(out, 'Crear cine de prueba relacionado con pelicula', 'POST /api/cinemas', cinema.json);
  const cinemaId = cinema.json?.data?.id;

  section(out, 'Eliminar cine de prueba', 'DELETE /api/cinemas/:id', (await call('DELETE', `/api/cinemas/${cinemaId}`)).json);
  section(out, 'Eliminar pelicula de prueba', 'DELETE /api/movies/:id', (await call('DELETE', `/api/movies/${movieId}`)).json);

  await writeFile(OUT, out.join('\n') + '\n', 'utf8');
  console.log(`Evidencia escrita en ${OUT}`);
  console.log(`database = ${health.json?.database}`);
}

main().catch((e) => { console.error('Error generando la evidencia:', e.message); console.error('Esta el servidor arrancado en', BASE, '?'); process.exit(1); });
