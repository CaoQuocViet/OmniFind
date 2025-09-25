'use client';

import { useState } from 'react';
import { Search, Calendar, Globe, BarChart3 } from 'lucide-react';

interface TrendsSearchProps {
  onSearch: (keywords: string[], timeframe: string, geo: string) => void;
  isLoading?: boolean;
}

export default function TrendsSearch({ onSearch, isLoading = false }: TrendsSearchProps) {
  const [keywords, setKeywords] = useState<string>('');
  const [timeframe, setTimeframe] = useState<string>('today 12-m');
  const [geo, setGeo] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keywords.trim()) return;

    const keywordArray = keywords
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0);

    if (keywordArray.length === 0) return;

    onSearch(keywordArray, timeframe, geo);
  };

  const timeframeOptions = [
    { value: 'now 1-H', label: 'Past hour' },
    { value: 'now 4-H', label: 'Past 4 hours' },
    { value: 'now 1-d', label: 'Past day' },
    { value: 'now 7-d', label: 'Past 7 days' },
    { value: 'today 1-m', label: 'Past month' },
    { value: 'today 3-m', label: 'Past 3 months' },
    { value: 'today 12-m', label: 'Past 12 months' },
    { value: 'today 5-y', label: 'Past 5 years' },
    { value: 'all', label: 'All time' },
  ];

  const geoOptions = [
    { value: '', label: 'Worldwide' },
    { value: 'US', label: 'United States' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'JP', label: 'Japan' },
    { value: 'IN', label: 'India' },
    { value: 'BR', label: 'Brazil' },
    { value: 'VN', label: 'Vietnam' },
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Search Trends</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Keywords Input */}
        <div>
          <label htmlFor="keywords" className="block text-sm font-medium text-gray-700 mb-2">
            <Search className="w-4 h-4 inline mr-1" />
            Search terms (separate with commas)
          </label>
          <input
            type="text"
            id="keywords"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="e.g., javascript, python, typescript"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <p className="text-xs text-gray-500 mt-1">
            You can compare up to 5 search terms
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Time Range */}
          <div>
            <label htmlFor="timeframe" className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-1" />
              Time range
            </label>
            <select
              id="timeframe"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            >
              {timeframeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Geography */}
          <div>
            <label htmlFor="geo" className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="w-4 h-4 inline mr-1" />
              Location
            </label>
            <select
              id="geo"
              value={geo}
              onChange={(e) => setGeo(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isLoading}
            >
              {geoOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !keywords.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Analyzing trends...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Search Trends
            </>
          )}
        </button>
      </form>
    </div>
  );
}
