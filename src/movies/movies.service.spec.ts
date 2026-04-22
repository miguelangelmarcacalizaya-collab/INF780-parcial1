import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ObjectLiteral, Repository, MoreThanOrEqual } from 'typeorm';
import { MoviesService } from './movies.service';
import { Movie } from './entities/movie.entity';
import { Genre } from './entities/movie.entity';
import { CreateMovieDto } from './dto/create-movie.dto';

type MockRepository<T extends ObjectLiteral = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const createMockRepository = <T extends ObjectLiteral = any>(): MockRepository<T> => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOneBy: jest.fn(),
  merge: jest.fn(),
  remove: jest.fn(),
});

const movieData: CreateMovieDto = {
  title: 'Inception',
  director: 'Christopher Nolan',
  genre: Genre.SCIFI,
  year: 2010,
  rating: 8.8,
  synopsis: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
};

const mockMovie: Movie = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: movieData.title,
  director: movieData.director,
  genre: movieData.genre,
  year: movieData.year,
  rating: movieData.rating,
  synopsis: movieData.synopsis ?? '',
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe('MoviesService', () => {
  let service: MoviesService;
  let repository: MockRepository<Movie>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: getRepositoryToken(Movie),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    repository = module.get<MockRepository<Movie>>(getRepositoryToken(Movie));
  });

  it('El servicio debe estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('debería crear y retornar una pelicula', async () => {
      repository.create!.mockReturnValue(mockMovie);
      repository.save!.mockResolvedValue(mockMovie);

      const result = await service.create(movieData); // 🔥 FIX

      expect(repository.create).toHaveBeenCalledWith(movieData);
      expect(repository.save).toHaveBeenCalledWith(mockMovie);
      expect(result).toEqual(mockMovie);
    });

    it('debe asignar un UUID automaticamente', async () => {
      repository.create!.mockReturnValue(mockMovie);
      repository.save!.mockResolvedValue(mockMovie);

      const result = await service.create(movieData);

      expect(result.id).toBeDefined();
      expect(result.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
      );
    });
  });

  // 🔥 SECCIÓN B (EXAMEN)

  describe('search', () => {

    it('B1: sin filtros debe retornar todas', async () => {
      repository.find!.mockResolvedValue([mockMovie]);

      const result = await service.search({});

      expect(repository.find).toHaveBeenCalledWith({ where: {} });
      expect(result).toEqual([mockMovie]);
    });

    it('B2: filtro por genre', async () => {
      repository.find!.mockResolvedValue([mockMovie]);

      await service.search({ genre: Genre.DRAMA });

      expect(repository.find).toHaveBeenCalledWith({
        where: { genre: Genre.DRAMA },
      });
    });

    it('B3: filtro por year', async () => {
      repository.find!.mockResolvedValue([mockMovie]);

      await service.search({ year: 2010 });

      expect(repository.find).toHaveBeenCalledWith({
        where: { year: 2010 },
      });
    });

    it('B4: filtro por minRating', async () => {
      repository.find!.mockResolvedValue([mockMovie]);

      await service.search({ minRating: 8 });

      expect(repository.find).toHaveBeenCalledWith({
        where: {
          rating: MoreThanOrEqual(8),
        },
      });
    });

    it('B5: combinación de filtros', async () => {
      repository.find!.mockResolvedValue([mockMovie]);

      await service.search({
        genre: Genre.DRAMA,
        year: 2010,
        minRating: 8,
      });

      expect(repository.find).toHaveBeenCalledWith({
        where: {
          genre: Genre.DRAMA,
          year: 2010,
          rating: MoreThanOrEqual(8),
        },
      });
    });

    it('B6: sin resultados', async () => {
      repository.find!.mockResolvedValue([]);

      const result = await service.search({});

      expect(result).toEqual([]);
    });
  });
});