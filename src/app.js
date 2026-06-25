import express from 'express';
import cors from 'cors';
import movieRoutes from './routes/movie.routes.js';
import cinemaRoutes from './routes/cinema.routes.js';
import seriesRoutes from './routes/series.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createMongoStore } from './repositories/mongoStore.js';

export function createApp({ store = createMongoStore(), databaseLabel = process.env.MONGODB_URI ? 'mongodb' : 'not-configured-for-tests' } = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({
      project: 'Proyecto 5 noSQL Movies API',
      status: 'running',
      endpoints: ['/api/health', '/api/movies', '/api/cinemas', '/api/series']
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      project: 'Proyecto 5 noSQL Movies API',
      database: databaseLabel
    });
  });

  app.use('/api/movies', movieRoutes(store));
  app.use('/api/cinemas', cinemaRoutes(store));
  app.use('/api/series', seriesRoutes(store));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
