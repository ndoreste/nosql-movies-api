function notFound(id) {
  const error = new Error(`No existe ninguna serie con id ${id}`);
  error.name = 'NotFoundError';
  error.statusCode = 404;
  return error;
}

export function createSeriesController(store) {
  return {
    async getSeries(_req, res, next) {
      try {
        const series = await store.series.find();
        res.json({ success: true, count: series.length, data: series });
      } catch (error) {
        next(error);
      }
    },

    async getSeriesById(req, res, next) {
      try {
        const serie = await store.series.findById(req.params.id);
        if (!serie) throw notFound(req.params.id);
        res.json({ success: true, data: serie });
      } catch (error) {
        next(error);
      }
    },

    async createSeries(req, res, next) {
      try {
        const serie = await store.series.create(req.body);
        res.status(201).json({ success: true, data: serie });
      } catch (error) {
        next(error);
      }
    },

    async updateSeries(req, res, next) {
      try {
        const serie = await store.series.update(req.params.id, req.body);
        if (!serie) throw notFound(req.params.id);
        res.json({ success: true, data: serie });
      } catch (error) {
        next(error);
      }
    },

    async deleteSeries(req, res, next) {
      try {
        const serie = await store.series.remove(req.params.id);
        if (!serie) throw notFound(req.params.id);
        res.json({ success: true, message: 'Serie eliminada correctamente', data: serie });
      } catch (error) {
        next(error);
      }
    }
  };
}
