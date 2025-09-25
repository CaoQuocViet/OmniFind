import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { AnalyzeTrendsDto, CompareKeywordsDto } from './dto/trends.dto';
import axios from 'axios';

@Injectable()
export class TrendsService {
  private readonly logger = new Logger(TrendsService.name);
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:5000';

  async analyzeTrends(analyzeTrendsDto: AnalyzeTrendsDto) {
    try {
      this.logger.log(`Analyzing trends for keywords: ${analyzeTrendsDto.keywords.join(', ')}`);
      
      const response = await axios.post(`${this.aiServiceUrl}/api/trends/analyze`, {
        keywords: analyzeTrendsDto.keywords,
        timeframe: analyzeTrendsDto.timeframe,
        geo: analyzeTrendsDto.geo,
      });

      return {
        success: true,
        data: response.data,
        analyzedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error analyzing trends: ${error.message}`);
      throw new HttpException(
        'Failed to analyze trends from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async compareKeywords(compareKeywordsDto: CompareKeywordsDto) {
    try {
      this.logger.log(`Comparing keywords: ${compareKeywordsDto.keywords.join(', ')}`);
      
      const response = await axios.post(`${this.aiServiceUrl}/api/trends/analyze`, {
        keywords: compareKeywordsDto.keywords,
        timeframe: compareKeywordsDto.timeframe,
        geo: compareKeywordsDto.geo,
      });

      // Process data for comparison view
      const comparisonData = this.processComparisonData(response.data, compareKeywordsDto.keywords);

      return {
        success: true,
        data: comparisonData,
        comparedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error comparing keywords: ${error.message}`);
      throw new HttpException(
        'Failed to compare keywords from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getRelatedTopics(keywords: string[], timeframe?: string, geo?: string) {
    try {
      this.logger.log(`Getting related topics for: ${keywords.join(', ')}`);
      
      const response = await axios.post(`${this.aiServiceUrl}/api/trends/related`, {
        keywords,
        timeframe: timeframe || 'today 12-m',
        geo: geo || '',
      });

      return {
        success: true,
        data: response.data,
        retrievedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error getting related topics: ${error.message}`);
      throw new HttpException(
        'Failed to get related topics from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getGeographicData(keywords: string[], timeframe?: string, resolution?: string) {
    try {
      this.logger.log(`Getting geographic data for: ${keywords.join(', ')}`);
      
      const response = await axios.post(`${this.aiServiceUrl}/api/trends/geographic`, {
        keywords,
        timeframe: timeframe || 'today 12-m',
        resolution: resolution || 'COUNTRY',
      });

      return {
        success: true,
        data: response.data,
        retrievedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error getting geographic data: ${error.message}`);
      throw new HttpException(
        'Failed to get geographic data from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getTrendingSuggestions(country?: string, language?: string) {
    try {
      this.logger.log(`Getting trending suggestions for country: ${country || 'US'}`);
      
      const params = new URLSearchParams();
      if (country) params.append('pn', country);
      if (language) params.append('hl', language);

      const response = await axios.get(`${this.aiServiceUrl}/api/trends/suggestions?${params}`);

      return {
        success: true,
        data: response.data,
        retrievedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error getting trending suggestions: ${error.message}`);
      throw new HttpException(
        'Failed to get trending suggestions from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getRealtimeTrends(country?: string, category?: string) {
    try {
      this.logger.log(`Getting realtime trends for country: ${country || 'US'}`);
      
      const params = new URLSearchParams();
      if (country) params.append('pn', country);
      if (category) params.append('cat', category);

      const response = await axios.get(`${this.aiServiceUrl}/api/trends/realtime?${params}`);

      return {
        success: true,
        data: response.data,
        retrievedAt: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Error getting realtime trends: ${error.message}`);
      throw new HttpException(
        'Failed to get realtime trends from AI service',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  private processComparisonData(data: any, keywords: string[]) {
    // Process and format data for comparison visualization
    if (!data || !data.data) return data;

    const processedData = {
      ...data,
      comparison: {
        keywords,
        summary: this.generateComparisonSummary(data.data, keywords),
        chartData: this.formatChartData(data.data, keywords),
      },
    };

    return processedData;
  }

  private generateComparisonSummary(data: any[], keywords: string[]) {
    // Generate summary statistics for comparison
    const summary = keywords.map(keyword => {
      const keywordData = data.filter(item => item[keyword] !== undefined);
      if (keywordData.length === 0) return { keyword, avg: 0, max: 0, trend: 'stable' };

      const values = keywordData.map(item => item[keyword]);
      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      const max = Math.max(...values);
      const trend = this.calculateTrend(values);

      return { keyword, avg: Math.round(avg), max, trend };
    });

    return summary;
  }

  private formatChartData(data: any[], keywords: string[]) {
    // Format data for chart visualization
    return data.map(item => {
      const formatted = { date: item.date, timestamp: item.timestamp };
      keywords.forEach(keyword => {
        formatted[keyword] = item[keyword] || 0;
      });
      return formatted;
    });
  }

  private calculateTrend(values: number[]): 'rising' | 'falling' | 'stable' {
    if (values.length < 2) return 'stable';
    
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    
    const change = ((secondAvg - firstAvg) / firstAvg) * 100;
    
    if (change > 10) return 'rising';
    if (change < -10) return 'falling';
    return 'stable';
  }
}
