function notFound(id) {
  const error = new Error(`No existe ninguna película con id ${id}`);
  error.name = 'NotFoundError';
  error.statusCode = 404;
  return error;
}

const MAX_SEARCH_LENGTH = 100;

// La búsqueda es por texto literal: se escapan los metacaracteres para que la
// entrada no se interprete como expresión regular (evita errores 500 y ReDoS).
function literalPattern(value) {
  if (value.length > MAX_SEARCH_LENGTH) {
    const error = new Error(`La búsqueda no puede superar ${MAX_SEARCH_LENGTH} caracteres`);
    error.name = 'ValidationError';
    throw error;
  }
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function createMovieController(store) {
  return {
    async getMovies(_req, res, next) {
      try {
        const movies = await store.movies.find();
        res.json({ success: true, count: movies.length, data: movies });
      } catch (error) {
        next(error);
      }
    },

    async getMovieById(req, res, next) {
      try {
        const movie = await store.movies.findById(req.params.id);
        if (!movie) throw notFound(req.params.id);
        res.json({ success: true, data: movie });
      } catch (error) {
        next(error);
      }
    },

    async getMoviesByTitle(req, res, next) {
      try {
        const title = literalPattern(req.params.title);
        const movies = await store.movies.find({ title: { $regex: title, $options: 'i' } });
        res.json({ success: true, count: movies.length, data: movies });
      } catch (error) {
        next(error);
      }
    },

    async getMoviesByGenre(req, res, next) {
      try {
        const genre = literalPattern(req.params.genre);
        const movies = await store.movies.find({ genre: { $regex: genre, $options: 'i' } });
        res.json({ success: true, count: movies.length, data: movies });
      } catch (error) {
        next(error);
      }
    },

    async getMoviesAfterYear(req, res, next) {
      try {
        const year = Number(req.params.year);
        if (!Number.isInteger(year)) {
          const error = new Error('El año debe ser un número entero');
          error.name = 'ValidationError';
          throw error;
        }
        const movies = await store.movies.find({ year: { $gt: year } });
        res.json({ success: true, count: movies.length, data: movies });
      } catch (error) {
        next(error);
      }
    },

    async createMovie(req, res, next) {
      try {
        const movie = await store.movies.create(req.body);
        res.status(201).json({ success: true, data: movie });
      } catch (error) {
        next(error);
      }
    },

    async updateMovie(req, res, next) {
      try {
        const movie = await store.movies.update(req.params.id, req.body);
        if (!movie) throw notFound(req.params.id);
        res.json({ success: true, data: movie });
      } catch (error) {
        next(error);
      }
    },

    async deleteMovie(req, res, next) {
      try {
        const movie = await store.movies.remove(req.params.id);
        if (!movie) throw notFound(req.params.id);
        res.json({ success: true, message: 'Película eliminada correctamente', data: movie });
      } catch (error) {
        next(error);
      }
    }
  };
}
