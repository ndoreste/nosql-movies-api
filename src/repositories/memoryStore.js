import crypto from 'node:crypto';
import { buildCinemaSeedPayloads, initialMovies, initialSeries } from '../data/initialData.js';

function now() {
  return new Date().toISOString();
}

function createCollection(requiredFields = []) {
  const items = new Map();

  function validate(payload, partial = false) {
    if (!partial) {
      for (const field of requiredFields) {
        if (payload[field] === undefined || payload[field] === null || payload[field] === '') {
          const error = new Error(`El campo ${field} es obligatorio`);
          error.name = 'ValidationError';
          throw error;
        }
      }
    }
  }

  return {
    insert(doc) {
      validate(doc);
      items.set(doc.id, doc);
      return doc;
    },
    async find(filter = {}) {
      return [...items.values()].filter((item) => matchesFilter(item, filter));
    },
    async findById(id) {
      return items.get(id) || null;
    },
    async create(payload) {
      validate(payload);
      const id = crypto.randomBytes(12).toString('hex');
      const doc = { id, ...payload, createdAt: now(), updatedAt: now() };
      items.set(id, doc);
      return doc;
    },
    async update(id, payload) {
      validate(payload, true);
      const current = items.get(id);
      if (!current) return null;
      const doc = { ...current, ...payload, id, updatedAt: now() };
      items.set(id, doc);
      return doc;
    },
    async remove(id) {
      const current = items.get(id);
      if (!current) return null;
      items.delete(id);
      return current;
    }
  };
}

function matchesFilter(item, filter) {
  return Object.entries(filter).every(([field, condition]) => {
    const value = item[field];

    if (condition && typeof condition === 'object' && '$regex' in condition) {
      const flags = condition.$options || '';
      return new RegExp(condition.$regex, flags).test(String(value));
    }

    if (condition && typeof condition === 'object' && '$gt' in condition) {
      return Number(value) > Number(condition.$gt);
    }

    return value === condition;
  });
}

export function createMemoryStore({ seed = false } = {}) {
  const store = {
    movies: createCollection(['title', 'director', 'year', 'genre']),
    cinemas: createCollection(['name', 'city', 'address']),
    series: createCollection(['title', 'creator', 'seasons', 'genre', 'platform'])
  };

  if (seed) {
    const seededMovies = initialMovies.map((movie) => {
      const id = crypto.randomBytes(12).toString('hex');
      return { id, ...movie, createdAt: now(), updatedAt: now() };
    });

    for (const movie of seededMovies) {
      store.movies.insert(movie);
    }

    const seededCinemas = buildCinemaSeedPayloads(seededMovies.map((movie) => movie.id)).map((cinema) => ({
      id: crypto.randomBytes(12).toString('hex'),
      ...cinema,
      createdAt: now(),
      updatedAt: now()
    }));

    for (const cinema of seededCinemas) {
      store.cinemas.insert(cinema);
    }

    for (const serie of initialSeries) {
      store.series.insert({
        id: crypto.randomBytes(12).toString('hex'),
        ...serie,
        createdAt: now(),
        updatedAt: now()
      });
    }
  }

  return store;
}
