import { IsArray, IsString, IsOptional, ArrayMinSize, ArrayMaxSize } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AnalyzeTrendsDto {
  @ApiProperty({
    description: 'Array of keywords to analyze',
    example: ['javascript', 'python', 'typescript'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one keyword is required' })
  @ArrayMaxSize(5, { message: 'Maximum 5 keywords allowed' })
  @IsString({ each: true })
  keywords: string[];

  @ApiPropertyOptional({
    description: 'Time frame for analysis',
    example: 'today 12-m',
    default: 'today 12-m',
  })
  @IsOptional()
  @IsString()
  timeframe?: string = 'today 12-m';

  @ApiPropertyOptional({
    description: 'Geographic location (country code)',
    example: 'US',
    default: '',
  })
  @IsOptional()
  @IsString()
  geo?: string = '';

  @ApiPropertyOptional({
    description: 'Category for filtering',
    example: 'Programming',
    default: 'all',
  })
  @IsOptional()
  @IsString()
  category?: string = 'all';
}

export class CompareKeywordsDto {
  @ApiProperty({
    description: 'Array of keywords to compare',
    example: ['react', 'vue', 'angular'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(2, { message: 'At least two keywords are required for comparison' })
  @ArrayMaxSize(5, { message: 'Maximum 5 keywords allowed for comparison' })
  @IsString({ each: true })
  keywords: string[];

  @ApiPropertyOptional({
    description: 'Time frame for comparison',
    example: 'today 12-m',
    default: 'today 12-m',
  })
  @IsOptional()
  @IsString()
  timeframe?: string = 'today 12-m';

  @ApiPropertyOptional({
    description: 'Geographic location (country code)',
    example: 'US',
    default: '',
  })
  @IsOptional()
  @IsString()
  geo?: string = '';
}

export class TrendSearchQueryDto {
  @ApiProperty({
    description: 'Comma-separated keywords',
    example: 'javascript,python,typescript',
  })
  @IsString()
  keywords: string;

  @ApiPropertyOptional({
    description: 'Time frame for search',
    example: 'today 12-m',
  })
  @IsOptional()
  @IsString()
  timeframe?: string;

  @ApiPropertyOptional({
    description: 'Geographic location',
    example: 'US',
  })
  @IsOptional()
  @IsString()
  geo?: string;

  @ApiPropertyOptional({
    description: 'Resolution for geographic data',
    example: 'COUNTRY',
  })
  @IsOptional()
  @IsString()
  resolution?: string;
}
