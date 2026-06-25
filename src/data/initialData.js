export const initialMovies = [
  {
    title: 'The Matrix',
    director: 'Hermanas Wachowski',
    year: 1999,
    genre: 'Acción'
  },
  {
    title: 'The Matrix Reloaded',
    director: 'Hermanas Wachowski',
    year: 2003,
    genre: 'Acción'
  },
  {
    title: 'Buscando a Nemo',
    director: 'Andrew Stanton',
    year: 2003,
    genre: 'Animación'
  },
  {
    title: 'Buscando a Dory',
    director: 'Andrew Stanton',
    year: 2016,
    genre: 'Animación'
  },
  {
    title: 'Interestelar',
    director: 'Christopher Nolan',
    year: 2014,
    genre: 'Ciencia ficción'
  },
  {
    title: '50 primeras citas',
    director: 'Peter Segal',
    year: 2004,
    genre: 'Comedia romántica'
  }
];

export const initialCinemas = [
  {
    name: 'Cines Prometeo Las Palmas',
    city: 'Las Palmas de Gran Canaria',
    address: 'Avenida Mesa y López 123',
    rooms: 8
  },
  {
    name: 'Multicines Atlántico',
    city: 'Las Palmas de Gran Canaria',
    address: 'Centro Comercial Atlántico',
    rooms: 10
  },
  {
    name: 'Cine Vegueta',
    city: 'Las Palmas de Gran Canaria',
    address: 'Calle Triana 45',
    rooms: 5
  }
];

export function buildCinemaSeedPayloads(movieIds) {
  return initialCinemas.map((cinema, index) => ({
    ...cinema,
    movies: movieIds.filter((_, movieIndex) => movieIndex % initialCinemas.length === index)
  }));
}


export const initialSeries = [
  {
    title: 'Dark',
    creator: 'Baran bo Odar y Jantje Friese',
    seasons: 3,
    genre: 'Ciencia ficción',
    platform: 'Netflix'
  },
  {
    title: 'The Last of Us',
    creator: 'Craig Mazin y Neil Druckmann',
    seasons: 2,
    genre: 'Drama postapocalíptico',
    platform: 'HBO Max'
  },
  {
    title: 'The Bear',
    creator: 'Christopher Storer',
    seasons: 3,
    genre: 'Comedia dramática',
    platform: 'Disney+'
  }
];
