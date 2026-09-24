import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createMemoryStore } from '../src/repositories/memoryStore.js';

function buildTestApp() {
  return createApp({ store: createMemoryStore() });
}

test('GET /api/health confirma el arranque del proyecto', async () => {
  const app = buildTestApp();
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.project, 'Proyecto 5 noSQL Movies API');
});

test('CRUD completo de Movies: crear, listar, modificar y eliminar', async () => {
  const app = buildTestApp();

  const created = await request(app)
    .post('/api/movies')
    .send({
      title: 'Matrix',
      director: 'Lana Wachowski, Lilly Wachowski',
      year: 1999,
      genre: 'Ciencia ficción',
      duration: 136,
      synopsis: 'Un programador descubre que la realidad es una simulación.'
    })
    .expect(201);

  assert.equal(created.body.data.title, 'Matrix');
  assert.ok(created.body.data.id);

  const list = await request(app).get('/api/movies').expect(200);
  assert.equal(list.body.count, 1);

  const updated = await request(app)
    .put(`/api/movies/${created.body.data.id}`)
    .send({ year: 2000, genre: 'Acción / Ciencia ficción' })
    .expect(200);

  assert.equal(updated.body.data.year, 2000);
  assert.equal(updated.body.data.genre, 'Acción / Ciencia ficción');

  await request(app).delete(`/api/movies/${created.body.data.id}`).expect(200);
  const empty = await request(app).get('/api/movies').expect(200);
  assert.equal(empty.body.count, 0);
});

test('Movies mantiene rutas GET heredadas por id, título, género y año mayor que el recibido', async () => {
  const app = buildTestApp();

  const matrix = await request(app)
    .post('/api/movies')
    .send({ title: 'Matrix', director: 'Lana Wachowski, Lilly Wachowski', year: 1999, genre: 'Ciencia ficción' })
    .expect(201);

  await request(app)
    .post('/api/movies')
    .send({ title: 'Interstellar', director: 'Christopher Nolan', year: 2014, genre: 'Ciencia ficción' })
    .expect(201);

  const byId = await request(app).get(`/api/movies/${matrix.body.data.id}`).expect(200);
  assert.equal(byId.body.data.title, 'Matrix');

  const byTitle = await request(app).get('/api/movies/title/matrix').expect(200);
  assert.equal(byTitle.body.count, 1);
  assert.equal(byTitle.body.data[0].title, 'Matrix');

  const byGenre = await request(app).get('/api/movies/genre/ciencia').expect(200);
  assert.equal(byGenre.body.count, 2);

  const invalidYear = await request(app).get('/api/movies/year/no-es-numero').expect(400);
  assert.equal(invalidYear.body.error, 'ValidationError');

  const afterYear = await request(app).get('/api/movies/year/2010').expect(200);
  assert.equal(afterYear.body.count, 1);
  assert.equal(afterYear.body.data[0].title, 'Interstellar');
  assert.ok(afterYear.body.data.every((movie) => movie.year > 2010));
});

test('Cinemas permite crear cines asociados a películas', async () => {
  const app = buildTestApp();

  const movie = await request(app)
    .post('/api/movies')
    .send({ title: 'Interstellar', director: 'Christopher Nolan', year: 2014, genre: 'Sci-Fi' })
    .expect(201);

  const cinema = await request(app)
    .post('/api/cinemas')
    .send({
      name: 'Cines Prometeo',
      city: 'Las Palmas de Gran Canaria',
      address: 'Avenida de ejemplo 123',
      rooms: 8,
      movies: [movie.body.data.id]
    })
    .expect(201);

  assert.equal(cinema.body.data.name, 'Cines Prometeo');
  assert.equal(cinema.body.data.city, 'Las Palmas de Gran Canaria');
  assert.equal(cinema.body.data.movies.length, 1);

  const list = await request(app).get('/api/cinemas').expect(200);
  assert.equal(list.body.count, 1);

  const byId = await request(app).get(`/api/cinemas/${cinema.body.data.id}`).expect(200);
  assert.equal(byId.body.data.city, 'Las Palmas de Gran Canaria');

  const updated = await request(app)
    .put(`/api/cinemas/${cinema.body.data.id}`)
    .send({ rooms: 10 })
    .expect(200);

  assert.equal(updated.body.data.rooms, 10);

  await request(app).delete(`/api/cinemas/${cinema.body.data.id}`).expect(200);
  const empty = await request(app).get('/api/cinemas').expect(200);
  assert.equal(empty.body.count, 0);
});

test('Modo memoria puede arrancar con películas y cines iniciales relacionados', async () => {
  const app = createApp({ store: createMemoryStore({ seed: true }) });

  const movies = await request(app).get('/api/movies').expect(200);
  assert.equal(movies.body.count, 6);
  assert.ok(movies.body.data.some((movie) => movie.title === 'The Matrix'));
  assert.ok(movies.body.data.some((movie) => movie.title === 'Interestelar'));

  const cinemas = await request(app).get('/api/cinemas').expect(200);
  assert.equal(cinemas.body.count, 3);
  assert.ok(cinemas.body.data.every((cinema) => cinema.city === 'Las Palmas de Gran Canaria'));
  assert.ok(cinemas.body.data.every((cinema) => cinema.movies.length > 0));

  const series = await request(app).get('/api/series').expect(200);
  assert.equal(series.body.count, 3);
  assert.ok(series.body.data.some((serie) => serie.title === 'Dark'));

  const byTitle = await request(app).get('/api/movies/title/matrix').expect(200);
  assert.equal(byTitle.body.count, 2);

  const byGenre = await request(app).get('/api/movies/genre/ciencia').expect(200);
  assert.equal(byGenre.body.count, 1);
  assert.equal(byGenre.body.data[0].title, 'Interestelar');

  const afterYear = await request(app).get('/api/movies/year/2010').expect(200);
  assert.deepEqual(
    afterYear.body.data.map((movie) => movie.title).sort(),
    ['Buscando a Dory', 'Interestelar']
  );
});


test('Series funciona como API REST opcional independiente con datos propios', async () => {
  const app = buildTestApp();

  const created = await request(app)
    .post('/api/series')
    .send({
      title: 'Dark',
      creator: 'Baran bo Odar y Jantje Friese',
      seasons: 3,
      genre: 'Ciencia ficción',
      platform: 'Netflix'
    })
    .expect(201);

  assert.equal(created.body.data.title, 'Dark');
  assert.ok(created.body.data.id);

  const list = await request(app).get('/api/series').expect(200);
  assert.equal(list.body.count, 1);

  const byId = await request(app).get(`/api/series/${created.body.data.id}`).expect(200);
  assert.equal(byId.body.data.platform, 'Netflix');

  const updated = await request(app)
    .put(`/api/series/${created.body.data.id}`)
    .send({ seasons: 4 })
    .expect(200);

  assert.equal(updated.body.data.seasons, 4);

  await request(app).delete(`/api/series/${created.body.data.id}`).expect(200);
  const empty = await request(app).get('/api/series').expect(200);
  assert.equal(empty.body.count, 0);
});

test('Controla errores de validación y recursos no encontrados', async () => {
  const app = buildTestApp();

  const bad = await request(app)
    .post('/api/movies')
    .send({ director: 'Sin título' })
    .expect(400);

  assert.equal(bad.body.error, 'ValidationError');

  const missing = await request(app)
    .put('/api/movies/64b7f3f0f2a1c0f0f0f0f0f0')
    .send({ title: 'No existe' })
    .expect(404);

  assert.equal(missing.body.error, 'NotFoundError');
});

test('La búsqueda por título y género trata la entrada como texto literal, no como expresión regular', async () => {
  const app = buildTestApp();

  await request(app)
    .post('/api/movies')
    .send({ title: 'Matrix (1999)', director: 'Lana Wachowski, Lilly Wachowski', year: 1999, genre: 'Ciencia ficción' })
    .expect(201);

  const parenthesis = await request(app).get('/api/movies/title/' + encodeURIComponent('(')).expect(200);
  assert.equal(parenthesis.body.count, 1);

  const dot = await request(app).get('/api/movies/title/' + encodeURIComponent('.*')).expect(200);
  assert.equal(dot.body.count, 0);

  const redos = await request(app).get('/api/movies/genre/' + encodeURIComponent('(a+)+$')).expect(200);
  assert.equal(redos.body.count, 0);

  const tooLong = await request(app).get('/api/movies/title/' + 'a'.repeat(101)).expect(400);
  assert.equal(tooLong.body.error, 'ValidationError');
});
