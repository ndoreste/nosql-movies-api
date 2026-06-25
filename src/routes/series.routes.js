import { Router } from 'express';
import { createSeriesController } from '../controllers/series.controller.js';

export default function seriesRoutes(store) {
  const router = Router();
  const controller = createSeriesController(store);

  router.get('/', controller.getSeries);
  router.get('/:id', controller.getSeriesById);
  router.post('/', controller.createSeries);
  router.put('/:id', controller.updateSeries);
  router.delete('/:id', controller.deleteSeries);

  return router;
}
