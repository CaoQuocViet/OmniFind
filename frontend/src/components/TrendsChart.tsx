'use client';

import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar, MapPin } from 'lucide-react';

interface TrendData {
  date: string;
  timestamp: number;
  [keyword: string]: string | number;
}

interface TrendsChartProps {
  data: TrendData[];
  keywords: string[];
  timeframe?: string;
  geo?: string;
  title?: string;
}

const COLORS = [
  '#3B82F6', // blue-500
  '#EF4444', // red-500
  '#10B981', // emerald-500
  '#F59E0B', // amber-500
  '#8B5CF6', // violet-500
];

export default function TrendsChart({ 
  data, 
  keywords, 
  timeframe = 'Past 12 months',
  geo = 'Worldwide',
  title = 'Interest over time'
}: TrendsChartProps) {
  const chartData = useMemo(() => {
    return data.map(item => ({
      ...item,
      formattedDate: new Date(item.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: data.length > 365 ? 'numeric' : undefined
      })
    }));
  }, [data]);

  const maxValue = useMemo(() => {
    let max = 0;
    keywords.forEach(keyword => {
      const values = data.map(item => Number(item[keyword]) || 0);
      max = Math.max(max, ...values);
    });
    return max;
  }, [data, keywords]);

  if (!data.length || !keywords.length) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center h-64 text-gray-400">
          <div className="text-center">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No trend data available</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            {title}
          </h3>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{timeframe}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            <span>{geo}</span>
          </div>
        </div>
      </div>

      {/* Keywords Legend */}
      <div className="mb-4 flex flex-wrap gap-3">
        {keywords.map((keyword, index) => (
          <div key={keyword} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            ></div>
            <span className="text-sm font-medium text-gray-700 capitalize">
              {keyword}
            </span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="formattedDate" 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#6b7280"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              domain={[0, Math.max(100, maxValue)]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
              labelStyle={{ color: '#374151', fontWeight: 'bold' }}
            />
            <Legend />
            
            {keywords.map((keyword, index) => (
              <Line
                key={keyword}
                type="monotone"
                dataKey={keyword}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: COLORS[index % COLORS.length] }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer */}
      <div className="mt-4 text-xs text-gray-500 border-t pt-4">
        <p>
          Numbers represent search interest relative to the highest point on the chart for the given region and time. 
          A value of 100 is the peak popularity for the term. A value of 50 means that the term is half as popular.
        </p>
      </div>
    </div>
  );
}
