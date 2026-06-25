function notFound(id) {
  const error = new Error(`No existe ningún cine con id ${id}`);
  error.name = 'NotFoundError';
  error.statusCode = 404;
  return error;
}

export function createCinemaController(store) {
  return {
    async getCinemas(_req, res, next) {
      try {
        const cinemas = await store.cinemas.find();
        res.json({ success: true, count: cinemas.length, data: cinemas });
      } catch (error) {
        next(error);
      }
    },

    async getCinemaById(req, res, next) {
      try {
        const cinema = await store.cinemas.findById(req.params.id);
        if (!cinema) throw notFound(req.params.id);
        res.json({ success: true, data: cinema });
      } catch (error) {
        next(error);
      }
    },

    async createCinema(req, res, next) {
      try {
        const cinema = await store.cinemas.create(req.body);
        res.status(201).json({ success: true, data: cinema });
      } catch (error) {
        next(error);
      }
    },

    async updateCinema(req, res, next) {
      try {
        const cinema = await store.cinemas.update(req.params.id, req.body);
        if (!cinema) throw notFound(req.params.id);
        res.json({ success: true, data: cinema });
      } catch (error) {
        next(error);
      }
    },

    async deleteCinema(req, res, next) {
      try {
        const cinema = await store.cinemas.remove(req.params.id);
        if (!cinema) throw notFound(req.params.id);
        res.json({ success: true, message: 'Cine eliminado correctamente', data: cinema });
      } catch (error) {
        next(error);
      }
    }
  };
}
