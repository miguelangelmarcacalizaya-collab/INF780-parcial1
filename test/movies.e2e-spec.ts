import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

const movieData = {
  title: 'Inception',
  director: 'Christopher Nolan',
  genre: 'sci-fi',
  year: 2010,
  rating: 8.8,
  synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
};

const updateData = {
  rating: 9.0,
  synopsis: 'Updated synopsis for testing purposes.',
};

const invalidUuid = 'not-a-valid-uuid';
const nonExistentUuid = '00000000-0000-4000-a000-000000000000';

describe('Movies E2E', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let createdMovieId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        errorHttpStatusCode: 422,
      }),
    );
    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);
    await dataSource.query('DELETE FROM movies');
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM movies');
    await app.close();
  });

  // Aquí las pruebas

  const seedMovies = [
  { title: 'Inception', director: 'C. Nolan', genre: 'sci-fi', year: 2010, rating: 8.8 },
  { title: 'Interstellar', director: 'C. Nolan', genre: 'sci-fi', year: 2014, rating: 8.6 },
  { title: 'The Godfather', director: 'F. Coppola', genre: 'drama', year: 1972, rating: 9.2 },
  { title: 'Pulp Fiction', director: 'Q. Tarantino', genre: 'drama', year: 1994, rating: 8.9 },
  { title: 'The Dark Knight', director: 'C. Nolan', genre: 'action', year: 2008, rating: 9.0 },
  { title: 'Toy Story', director: 'J. Lasseter', genre: 'animation', year: 1995, rating: 8.3 },
];


beforeAll(async () => {
  await dataSource.query('DELETE FROM movies');

  for (const movie of seedMovies) {
    await request(app.getHttpServer())
      .post('/movies')
      .send(movie);
  }
});


afterAll(async () => {
  await dataSource.query('DELETE FROM movies');
});


it('D1: sin filtros retorna todas', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search')
    .expect(200);

  expect(res.body.length).toBe(6);
});


it('D2: filtro genre sci-fi', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search?genre=sci-fi')
    .expect(200);

  expect(res.body.length).toBe(2);
});


it('D3: filtro year 1994', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search?year=1994')
    .expect(200);

  expect(res.body[0].title).toBe('Pulp Fiction');
});


it('D4: rating >= 9', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search?minRating=9')
    .expect(200);

  expect(res.body.length).toBe(2);
});


it('D5: drama + rating 9', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search?genre=drama&minRating=9')
    .expect(200);

  expect(res.body.length).toBe(1);
  expect(res.body[0].title).toBe('The Godfather');
});


it('D6: género inexistente', async () => {
  const res = await request(app.getHttpServer())
    .get('/movies/search?genre=horror')
    .expect(200);

  expect(res.body).toEqual([]);
});


it('D8: year inválido', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?year=invalid')
    .expect(422);
});
});
