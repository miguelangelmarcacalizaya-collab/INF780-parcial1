import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, NotFoundException } from '@nestjs/common';
import request from 'supertest';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { Genre } from './entities/movie.entity';
import { Movie } from './entities/movie.entity';



const mockMoviesService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  search: jest.fn(),
};

const movieData = {
  title: 'Inception',
  director: 'Christopher Nolan',
  genre: 'sci-fi',
  year: 2010,
  rating: 8.8,
  synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
};

const mockMovie: Movie = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: 'Inception',
  director: 'Christopher Nolan',
  genre: Genre.SCIFI,
  year: 2010,
  rating: 8.8,
  synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
  createdAt: new Date(),
  updatedAt: new Date(),
};

const validUuid = '550e8400-e29b-41d4-a716-446655440000';
const invalidUuid = 'not-a-valid-uuid';
const nonExistentUuid = '00000000-0000-4000-a000-000000000000';

describe('MoviesController (Integration)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        {
          provide: MoviesService,
          useValue: mockMoviesService,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        errorHttpStatusCode: 422,
      }),
    );
    await app.init();

    jest.clearAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  // Aquí las pruebas

  it('should be defined', () => {
  expect(true).toBe(true);
});

//c1: GET /movies/search sin filtros

it('C1: GET /movies/search sin filtros', async () => {
  mockMoviesService.search.mockResolvedValue([]);

  const res = await request(app.getHttpServer())
    .get('/movies/search')
    .expect(200);

  expect(res.body).toEqual([]);
  expect(mockMoviesService.search).toHaveBeenCalledWith({});
});

//C2: GET /movies/search con filtro genre

it('C2: filtro genre', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?genre=drama')
    .expect(200);

  expect(mockMoviesService.search).toHaveBeenCalledWith({
    genre: 'drama',
  });
});

//C3: GET /movies/search con year y minRating como number

it('C3: year y minRating como number', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?year=2010&minRating=8.5')
    .expect(200);

  expect(mockMoviesService.search).toHaveBeenCalledWith({
    year: 2010,
    minRating: 8.5,
  });
});

//C4: GET /movies/search con genre inválido

it('C4: genre inválido', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?genre=unknown')
    .expect(422);
});

//C5: GET /movies/search con year fuera de rango

it('C5: year fuera de rango', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?year=1500')
    .expect(422);
});

//C6: GET /movies/search con minRating fuera de rango

it('C6: rating inválido', async () => {
  await request(app.getHttpServer())
    .get('/movies/search?minRating=11')
    .expect(422);
});

});
