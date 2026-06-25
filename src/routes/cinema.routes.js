import { Router } from 'express';
import { createCinemaController } from '../controllers/cinema.controller.js';

export default function cinemaRoutes(store) {
  const router = Router();
  const controller = createCinemaController(store);

  router.get('/', controller.getCinemas);
  router.get('/:id', controller.getCinemaById);
  router.post('/', controller.createCinema);
  router.put('/:id', controller.updateCinema);
  router.delete('/:id', controller.deleteCinema);

  return router;
}
