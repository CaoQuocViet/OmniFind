'use client';

import { useState, useEffect } from 'react';
import { Search, TrendingUp, Globe, Calendar, Users, BarChart3, Map, Filter, Download, Share2 } from 'lucide-react';
import GoogleTrendsChart from '@/components/GoogleTrendsChart';

interface TrendData {
  date: string;
  timestamp: number;
  [keyword: string]: string | number;
}

interface RelatedData {
  topics: Array<{
    title: string;
    type: string;
    value: number;
  }>;
  queries: Array<{
    query: string;
    value: number;
  }>;
}

interface GeoData {
  geoName: string;
  geoCode: string;
  [keyword: string]: string | number;
}

export default function GoogleTrendsClone() {
  const [searchTerms, setSearchTerms] = useState<string>('');
  const [selectedTimeframe, setSelectedTimeframe] = useState('today 12-m');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('0');
  const [activeKeywords, setActiveKeywords] = useState<string[]>([]);
  const [trendsData, setTrendsData] = useState<TrendData[]>([]);
  const [relatedData, setRelatedData] = useState<RelatedData>({ topics: [], queries: [] });
  const [geoData, setGeoData] = useState<GeoData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'timeline' | 'regional' | 'related'>('timeline');

  const categories = [
    { value: '0', label: 'All categories' },
    { value: '3', label: 'Arts & Entertainment' },
    { value: '5', label: 'Autos & Vehicles' },
    { value: '8', label: 'Beauty & Fitness' },
    { value: '12', label: 'Business & Industrial' },
    { value: '16', label: 'Computers & Electronics' },
    { value: '174', label: 'Finance' },
    { value: '6', label: 'Food & Drink' },
    { value: '20', label: 'Games' },
    { value: '45', label: 'Health' },
    { value: '1281', label: 'Hobbies & Leisure' },
    { value: '15', label: 'Home & Garden' },
    { value: '299', label: 'Internet & Telecom' },
    { value: '65', label: 'Jobs & Education' },
    { value: '7', label: 'Law & Government' },
    { value: '958', label: 'News' },
    { value: '1237', label: 'Online Communities' },
    { value: '23', label: 'People & Society' },
    { value: '1069', label: 'Pets & Animals' },
    { value: '13', label: 'Real Estate' },
    { value: '1115', label: 'Reference' },
    { value: '544', label: 'Science' },
    { value: '11', label: 'Shopping' },
    { value: '71', label: 'Sports' },
    { value: '67', label: 'Travel' }
  ];

  const timeframes = [
    { value: 'now 1-H', label: 'Past hour' },
    { value: 'now 4-H', label: 'Past 4 hours' },
    { value: 'now 1-d', label: 'Past day' },
    { value: 'now 7-d', label: 'Past 7 days' },
    { value: 'today 1-m', label: 'Past month' },
    { value: 'today 3-m', label: 'Past 3 months' },
    { value: 'today 12-m', label: 'Past 12 months' },
    { value: 'today 5-y', label: 'Past 5 years' },
    { value: 'all', label: '2004 - present' }
  ];

  const regions = [
    { value: '', label: 'Worldwide' },
    { value: 'US', label: 'United States' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'IT', label: 'Italy' },
    { value: 'ES', label: 'Spain' },
    { value: 'JP', label: 'Japan' },
    { value: 'KR', label: 'South Korea' },
    { value: 'IN', label: 'India' },
    { value: 'BR', label: 'Brazil' },
    { value: 'MX', label: 'Mexico' },
    { value: 'AR', label: 'Argentina' },
    { value: 'VN', label: 'Vietnam' },
    { value: 'TH', label: 'Thailand' },
    { value: 'SG', label: 'Singapore' },
    { value: 'MY', label: 'Malaysia' },
    { value: 'ID', label: 'Indonesia' },
    { value: 'PH', label: 'Philippines' }
  ];

  const handleSearch = async () => {
    if (!searchTerms.trim()) return;
    
    setIsLoading(true);
    const keywords = searchTerms.split(',').map(k => k.trim()).filter(k => k.length > 0);
    setActiveKeywords(keywords);

    try {
      // Search trends data
      const trendsResponse = await fetch('http://localhost:3001/api/trends/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords,
          timeframe: selectedTimeframe,
          geo: selectedRegion,
        }),
      });

      if (trendsResponse.ok) {
        const trendsResult = await trendsResponse.json();
        if (trendsResult.success) {
          setTrendsData(trendsResult.data.data);
        }
      }

      // Get geographic data
      if (activeTab === 'regional') {
        const geoResponse = await fetch(`http://localhost:3001/api/trends/geographic?keywords=${keywords.join(',')}&timeframe=${selectedTimeframe}`);
        if (geoResponse.ok) {
          const geoResult = await geoResponse.json();
          if (geoResult.success) {
            setGeoData(geoResult.data.data);
          }
        }
      }

      // Get related data
      if (activeTab === 'related') {
        const relatedResponse = await fetch(`http://localhost:3001/api/trends/related?keywords=${keywords.join(',')}&timeframe=${selectedTimeframe}&geo=${selectedRegion}`);
        if (relatedResponse.ok) {
          const relatedResult = await relatedResponse.json();
          if (relatedResult.success) {
            // Process related data (simplified for demo)
            setRelatedData({ topics: [], queries: [] });
          }
        }
      }

    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addKeyword = (keyword: string) => {
    setSearchTerms(prev => {
      const terms = prev.split(',').map(t => t.trim()).filter(t => t.length > 0);
      if (!terms.includes(keyword) && terms.length < 5) {
        return [...terms, keyword].join(', ');
      }
      return prev;
    });
  };

  const removeKeyword = (keyword: string) => {
    const newKeywords = activeKeywords.filter(k => k !== keyword);
    setActiveKeywords(newKeywords);
    setSearchTerms(newKeywords.join(', '));
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Google Trends Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-medium text-gray-900">Google Trends</h1>
                  <p className="text-xs text-gray-500">Clone by OmniFind</p>
                </div>
              </div>
              
              {/* Navigation */}
              <nav className="hidden md:flex space-x-6">
                <button className="text-blue-600 font-medium border-b-2 border-blue-600 pb-2">
                  Explore
                </button>
                <button className="text-gray-600 hover:text-gray-900 pb-2">
                  Trending searches
                </button>
                <button className="text-gray-600 hover:text-gray-900 pb-2">
                  Year in Search
                </button>
              </nav>
            </div>

            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-gray-900">
                <Share2 className="w-5 h-5" />
              </button>
              <button className="text-gray-600 hover:text-gray-900">
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Interface */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          {/* Search Box */}
          <div className="relative mb-6">
            <div className="flex items-center border border-gray-300 rounded-lg focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500">
              <Search className="w-5 h-5 text-gray-400 ml-3" />
              <input
                type="text"
                value={searchTerms}
                onChange={(e) => setSearchTerms(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Enter a search term or a topic"
                className="flex-1 px-3 py-3 border-0 rounded-lg focus:outline-none"
              />
              <button
                onClick={handleSearch}
                disabled={isLoading || !searchTerms.trim()}
                className="px-6 py-3 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 disabled:bg-gray-400 font-medium"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>

          {/* Active Keywords */}
          {activeKeywords.length > 0 && (
            <div className="mb-6">
              <div className="flex flex-wrap gap-2">
                {activeKeywords.map((keyword, index) => (
                  <div
                    key={keyword}
                    className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full"
                  >
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#9aa0a6'][index % 5] }}
                    />
                    <span className="text-sm font-medium text-gray-900">{keyword}</span>
                    <button
                      onClick={() => removeKeyword(keyword)}
                      className="w-4 h-4 text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Globe className="w-4 h-4 inline mr-1" />
                Worldwide
              </label>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                {regions.map(region => (
                  <option key={region.value} value={region.value}>
                    {region.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4 inline mr-1" />
                Past 12 months
              </label>
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                {timeframes.map(timeframe => (
                  <option key={timeframe.value} value={timeframe.value}>
                    {timeframe.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Filter className="w-4 h-4 inline mr-1" />
                All categories
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                {categories.map(category => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <BarChart3 className="w-4 h-4 inline mr-1" />
                Web Search
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="web">Web Search</option>
                <option value="images">Image Search</option>
                <option value="news">News Search</option>
                <option value="shopping">Shopping</option>
                <option value="youtube">YouTube Search</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Tabs */}
        {activeKeywords.length > 0 && (
          <div className="mb-6">
            <div className="flex space-x-8 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('timeline')}
                className={`pb-3 px-1 font-medium text-sm ${
                  activeTab === 'timeline'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Interest over time
              </button>
              <button
                onClick={() => setActiveTab('regional')}
                className={`pb-3 px-1 font-medium text-sm ${
                  activeTab === 'regional'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Interest by region
              </button>
              <button
                onClick={() => setActiveTab('related')}
                className={`pb-3 px-1 font-medium text-sm ${
                  activeTab === 'related'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Related topics
              </button>
            </div>
          </div>
        )}

        {/* Results Content */}
        {activeKeywords.length > 0 && (
          <div className="space-y-8">
            {activeTab === 'timeline' && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Interest over time</h3>
                <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                  {isLoading ? (
                    <div className="text-gray-500">Loading chart...</div>
                  ) : trendsData.length > 0 ? (
                    <GoogleTrendsChart data={trendsData} keywords={activeKeywords} />
                  ) : (
                    <div className="text-gray-500">Search for keywords to see trends</div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Numbers represent search interest relative to the highest point on the chart for the given region and time. 
                  A value of 100 is the peak popularity for the term. A value of 50 means that the term is half as popular. 
                  A score of 0 means there was not enough data for this term.
                </p>
              </div>
            )}

            {activeTab === 'regional' && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Interest by region</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="h-80 bg-gray-50 rounded flex items-center justify-center">
                    <div className="text-gray-500">World map will be rendered here</div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Top regions</h4>
                    <div className="space-y-2">
                      {[...Array(10)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between py-2">
                          <span className="text-gray-700">Country {i + 1}</span>
                          <span className="text-gray-900 font-medium">{100 - i * 10}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'related' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Related topics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <button className="text-sm text-blue-600 border-b border-blue-600">Top</button>
                      <button className="text-sm text-gray-600 hover:text-gray-900">Rising</button>
                    </div>
                    <div className="space-y-3 mt-4">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div>
                            <div className="text-gray-900 font-medium">Related Topic {i + 1}</div>
                            <div className="text-xs text-gray-500">Topic category</div>
                          </div>
                          <div className="text-gray-900 font-medium">{100 - i * 20}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Related queries</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <button className="text-sm text-blue-600 border-b border-blue-600">Top</button>
                      <button className="text-sm text-gray-600 hover:text-gray-900">Rising</button>
                    </div>
                    <div className="space-y-3 mt-4">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="text-gray-900">{activeKeywords[0]} related query {i + 1}</div>
                          <div className="text-gray-900 font-medium">{100 - i * 15}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Welcome State */}
        {activeKeywords.length === 0 && (
          <div className="text-center py-16">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-medium text-gray-900 mb-2">
              Explore what the world is searching for
            </h2>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Enter a search term above to explore its popularity over time, geographic distribution, 
              related topics, and trending searches.
            </p>
            
            {/* Trending Searches */}
            <div className="max-w-4xl mx-auto">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Trending searches</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['AI technology', 'Climate change', 'World Cup 2024', 'Electric cars', 'Space exploration', 'Cryptocurrency'].map((term, index) => (
                  <button
                    key={term}
                    onClick={() => addKeyword(term)}
                    className="p-4 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{term}</span>
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="text-sm text-gray-600">+{Math.floor(Math.random() * 200 + 50)}%</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
