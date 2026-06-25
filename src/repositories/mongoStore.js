import { Movie } from '../models/movie.model.js';
import { Cinema } from '../models/cinema.model.js';
import { Series } from '../models/series.model.js';

function toPlain(doc) {
  return doc?.toJSON ? doc.toJSON() : doc;
}

function createMongooseCollection(Model, populatePath = null) {
  return {
    async find(filter = {}) {
      const query = Model.find(filter).sort({ createdAt: -1 });
      if (populatePath) query.populate(populatePath);
      return (await query).map(toPlain);
    },
    async findById(id) {
      const query = Model.findById(id);
      if (populatePath) query.populate(populatePath);
      return toPlain(await query);
    },
    async create(payload) {
      const doc = await Model.create(payload);
      if (!populatePath) return toPlain(doc);
      return toPlain(await Model.findById(doc._id).populate(populatePath));
    },
    async update(id, payload) {
      const query = Model.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true
      });
      if (populatePath) query.populate(populatePath);
      return toPlain(await query);
    },
    async remove(id) {
      return toPlain(await Model.findByIdAndDelete(id));
    }
  };
}

export function createMongoStore() {
  return {
    movies: createMongooseCollection(Movie),
    cinemas: createMongooseCollection(Cinema, 'movies'),
    series: createMongooseCollection(Series)
  };
}
