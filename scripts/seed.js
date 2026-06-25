import 'dotenv/config';
import { connectDatabase } from '../src/config/database.js';
import { initialMovies, buildCinemaSeedPayloads, initialSeries } from '../src/data/initialData.js';
import { Movie } from '../src/models/movie.model.js';
import { Cinema } from '../src/models/cinema.model.js';
import { Series } from '../src/models/series.model.js';

async function seed() {
  await connectDatabase();

  await Promise.all([Movie.deleteMany({}), Cinema.deleteMany({}), Series.deleteMany({})]);

  const movies = await Movie.insertMany(initialMovies);
  const movieIds = movies.map((movie) => movie._id);
  const cinemaPayloads = buildCinemaSeedPayloads(movieIds);
  const cinemas = await Cinema.insertMany(cinemaPayloads);
  const series = await Series.insertMany(initialSeries);

  console.log('Seed completada correctamente');
  console.log(`Películas cargadas: ${movies.length}`);
  console.log(`Cines cargados: ${cinemas.length}`);
  console.log(`Series cargadas: ${series.length}`);
  console.log('Ciudad de los cines: Las Palmas de Gran Canaria');
}

try {
  await seed();
  process.exit(0);
} catch (error) {
  console.error('Error ejecutando seed:', error.message);
  process.exit(1);
}
