'use client';

import { useState } from 'react';
import TrendsSearch from '@/components/TrendsSearch';
import TrendsChart from '@/components/TrendsChart';
import { TrendingUp, Globe, Search as SearchIcon } from 'lucide-react';

interface TrendData {
  date: string;
  timestamp: number;
  [keyword: string]: string | number;
}

interface SearchResult {
  success: boolean;
  data: {
    data: TrendData[];
    keywords: string[];
    timeframe: string;
    geo: string;
  };
  analyzedAt: string;
}

export default function Home() {
  const [trendsData, setTrendsData] = useState<TrendData[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [timeframe, setTimeframe] = useState<string>('');
  const [geo, setGeo] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchKeywords: string[], searchTimeframe: string, searchGeo: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3001/api/trends/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: searchKeywords,
          timeframe: searchTimeframe,
          geo: searchGeo,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: SearchResult = await response.json();
      
      if (result.success && result.data) {
        setTrendsData(result.data.data);
        setKeywords(result.data.keywords);
        setTimeframe(result.data.timeframe);
        setGeo(result.data.geo || 'Worldwide');
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err) {
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while searching');
    } finally {
      setIsLoading(false);
    }
  };

  const getTimeframeLabel = (tf: string) => {
    const timeframeMap: { [key: string]: string } = {
      'now 1-H': 'Past hour',
      'now 4-H': 'Past 4 hours',
      'now 1-d': 'Past day',
      'now 7-d': 'Past 7 days',
      'today 1-m': 'Past month',
      'today 3-m': 'Past 3 months',
      'today 12-m': 'Past 12 months',
      'today 5-y': 'Past 5 years',
      'all': 'All time',
    };
    return timeframeMap[tf] || tf;
  };

  const getGeoLabel = (geoCode: string) => {
    const geoMap: { [key: string]: string } = {
      '': 'Worldwide',
      'US': 'United States',
      'GB': 'United Kingdom',
      'CA': 'Canada',
      'AU': 'Australia',
      'DE': 'Germany',
      'FR': 'France',
      'JP': 'Japan',
      'IN': 'India',
      'BR': 'Brazil',
      'VN': 'Vietnam',
    };
    return geoMap[geoCode] || geoCode || 'Worldwide';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">OmniFind</h1>
                <p className="text-gray-600">Discover trending topics and search insights</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Globe className="w-4 h-4" />
              <span>Powered by Google Trends</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Form */}
        <TrendsSearch onSearch={handleSearch} isLoading={isLoading} />

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <div className="flex items-center gap-2 text-red-800">
              <SearchIcon className="w-5 h-5" />
              <h3 className="font-semibold">Search Error</h3>
            </div>
            <p className="text-red-700 mt-2">{error}</p>
            <p className="text-red-600 text-sm mt-1">
              Please make sure the backend services are running and try again.
            </p>
          </div>
        )}

        {/* Results */}
        {trendsData.length > 0 && keywords.length > 0 && (
          <div className="space-y-8">
            {/* Main Chart */}
            <TrendsChart
              data={trendsData}
              keywords={keywords}
              timeframe={getTimeframeLabel(timeframe)}
              geo={getGeoLabel(geo)}
            />

            {/* Statistics Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Keywords Analyzed</h3>
                <div className="space-y-2">
                  {keywords.map((keyword, index) => (
                    <div key={keyword} className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ 
                          backgroundColor: ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'][index % 5]
                        }}
                      ></div>
                      <span className="text-gray-700 capitalize">{keyword}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Time Period</h3>
                <p className="text-gray-700">{getTimeframeLabel(timeframe)}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {trendsData.length} data points
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Geographic Region</h3>
                <p className="text-gray-700">{getGeoLabel(geo)}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Search interest data
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        {trendsData.length === 0 && !isLoading && !error && (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl shadow-lg p-12 max-w-2xl mx-auto">
              <TrendingUp className="w-16 h-16 text-blue-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to OmniFind
              </h2>
              <p className="text-gray-600 mb-8">
                Explore the world's trending topics and search patterns. Enter keywords above to discover 
                how search interest changes over time and across different regions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                <div className="flex items-start gap-3">
                  <SearchIcon className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Search Trends</h3>
                    <p className="text-sm text-gray-600">Analyze interest over time for any topic</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Global Insights</h3>
                    <p className="text-sm text-gray-600">Compare trends across different countries</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-gray-900">Real-time Data</h3>
                    <p className="text-sm text-gray-600">Get up-to-date search patterns</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2025 OmniFind. Built with Next.js, NestJS, and Python Flask.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
