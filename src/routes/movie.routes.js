import { Router } from 'express';
import { createMovieController } from '../controllers/movie.controller.js';

export default function movieRoutes(store) {
  const router = Router();
  const controller = createMovieController(store);

  router.get('/', controller.getMovies);
  router.get('/title/:title', controller.getMoviesByTitle);
  router.get('/genre/:genre', controller.getMoviesByGenre);
  router.get('/year/:year', controller.getMoviesAfterYear);
  router.get('/:id', controller.getMovieById);
  router.post('/', controller.createMovie);
  router.put('/:id', controller.updateMovie);
  router.delete('/:id', controller.deleteMovie);

  return router;
}
