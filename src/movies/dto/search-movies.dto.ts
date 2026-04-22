import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { Genre } from '../entities/movie.entity';

export class SearchMoviesDto {
@ApiPropertyOptional({ enum: Genre })
@IsOptional()
@IsEnum(Genre, { message: 'genre must be a valid enum value' })
genre?: Genre;

@ApiPropertyOptional()
@IsOptional()
@Type(() => Number)
@IsInt()
@Min(1888)
@Max(2030)
year?: number;

@ApiPropertyOptional()
@IsOptional()
@Type(() => Number)
@IsNumber()
@Min(0)
@Max(10)
minRating?: number;
}