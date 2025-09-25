import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TrendsService } from './trends.service';
import { AnalyzeTrendsDto, CompareKeywordsDto } from './dto/trends.dto';

@ApiTags('trends')
@Controller('trends')
export class TrendsController {
  constructor(private readonly trendsService: TrendsService) {}

  @Post('search')
  @ApiOperation({ summary: 'Search and analyze trends for keywords' })
  @ApiResponse({ status: 200, description: 'Trend analysis completed successfully' })
  @ApiBody({ type: AnalyzeTrendsDto })
  async searchTrends(@Body() analyzeTrendsDto: AnalyzeTrendsDto) {
    return this.trendsService.analyzeTrends(analyzeTrendsDto);
  }

  @Post('compare')
  @ApiOperation({ summary: 'Compare multiple keywords' })
  @ApiResponse({ status: 200, description: 'Keywords comparison completed' })
  @ApiBody({ type: CompareKeywordsDto })
  async compareTrends(@Body() compareKeywordsDto: CompareKeywordsDto) {
    return this.trendsService.compareKeywords(compareKeywordsDto);
  }

  @Get('related')
  @ApiOperation({ summary: 'Get related topics and queries' })
  @ApiResponse({ status: 200, description: 'Related data retrieved successfully' })
  async getRelatedTopics(
    @Query('keywords') keywords: string,
    @Query('timeframe') timeframe?: string,
    @Query('geo') geo?: string,
  ) {
    const keywordArray = keywords.split(',').map(k => k.trim());
    return this.trendsService.getRelatedTopics(keywordArray, timeframe, geo);
  }

  @Get('geographic')
  @ApiOperation({ summary: 'Get geographic distribution of trends' })
  @ApiResponse({ status: 200, description: 'Geographic data retrieved successfully' })
  async getGeographicData(
    @Query('keywords') keywords: string,
    @Query('timeframe') timeframe?: string,
    @Query('resolution') resolution?: string,
  ) {
    const keywordArray = keywords.split(',').map(k => k.trim());
    return this.trendsService.getGeographicData(keywordArray, timeframe, resolution);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get trending searches by country' })
  @ApiResponse({ status: 200, description: 'Trending searches retrieved successfully' })
  async getTrendingSuggestions(
    @Query('country') country?: string,
    @Query('language') language?: string,
  ) {
    return this.trendsService.getTrendingSuggestions(country, language);
  }

  @Get('realtime')
  @ApiOperation({ summary: 'Get real-time trending searches' })
  @ApiResponse({ status: 200, description: 'Real-time trends retrieved successfully' })
  async getRealtimeTrends(
    @Query('country') country?: string,
    @Query('category') category?: string,
  ) {
    return this.trendsService.getRealtimeTrends(country, category);
  }
}
