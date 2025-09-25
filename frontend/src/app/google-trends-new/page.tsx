'use client';

import { useState, useEffect } from 'react';

export default function GoogleTrendsPage() {
  const [keywords, setKeywords] = useState<string[]>(['']);
  const [timeframe, setTimeframe] = useState('today 12-m');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('0');
  const [trendsData, setTrendsData] = useState<any[]>([]);
  const [regionalData, setRegionalData] = useState<any[]>([]);
  const [relatedTopics, setRelatedTopics] = useState<any>({});
  const [relatedQueries, setRelatedQueries] = useState<any>({});
  const [trendingSearches, setTrendingSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeView, setActiveView] = useState<'explore' | 'trending' | 'year-search'>('explore');

  // Colors for keywords (matching Google Trends)
  const keywordColors = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#9aa0a6'];

  const timeframes = [
    { value: 'now 1-H', label: 'Giờ qua' },
    { value: 'now 4-H', label: '4 giờ qua' },
    { value: 'now 1-d', label: 'Ngày qua' },
    { value: 'now 7-d', label: '7 ngày qua' },
    { value: 'today 1-m', label: '30 ngày qua' },
    { value: 'today 3-m', label: '90 ngày qua' },
    { value: 'today 12-m', label: '12 tháng qua' },
    { value: 'today 5-y', label: '5 năm qua' },
    { value: 'all', label: '2004 - hiện tại' }
  ];

  const categories = [
    { value: '0', label: 'Tất cả danh mục' },
    { value: '3', label: 'Nghệ thuật & Giải trí' },
    { value: '5', label: 'Ô tô & Xe cộ' },
    { value: '8', label: 'Làm đẹp & Thể hình' },
    { value: '12', label: 'Kinh doanh & Công nghiệp' },
    { value: '16', label: 'Máy tính & Điện tử' },
    { value: '174', label: 'Tài chính' },
    { value: '67', label: 'Thực phẩm & Đồ uống' },
    { value: '45', label: 'Trò chơi' },
    { value: '107', label: 'Sức khỏe' },
    { value: '31', label: 'Nhà cửa & Vườn tược' },
    { value: '71', label: 'Việc làm & Giáo dục' },
    { value: '299', label: 'Luật & Chính phủ' },
    { value: '95', label: 'Tin tức' },
    { value: '69', label: 'Mua sắm' },
    { value: '20', label: 'Thể thao' },
    { value: '13', label: 'Công nghệ' },
    { value: '47', label: 'Du lịch' }
  ];

  const addKeyword = () => {
    if (keywords.length < 5) {
      setKeywords([...keywords, '']);
    }
  };

  const removeKeyword = (index: number) => {
    if (keywords.length > 1) {
      const newKeywords = keywords.filter((_, i) => i !== index);
      setKeywords(newKeywords);
    }
  };

  const updateKeyword = (index: number, value: string) => {
    const newKeywords = [...keywords];
    newKeywords[index] = value;
    setKeywords(newKeywords);
  };

  const searchTrends = async () => {
    setIsLoading(true);
    try {
      const validKeywords = keywords.filter(k => k.trim() !== '');
      if (validKeywords.length === 0) return;

      const API_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:5000';

      // Interest over time
      const interestResponse = await fetch(`${API_URL}/api/trends/interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: validKeywords,
          timeframe,
          geo: location
        })
      });
      const interestData = await interestResponse.json();
      if (interestData.data) {
        setTrendsData(interestData.data);
      }

      // Regional data
      const regionalResponse = await fetch(`${API_URL}/api/trends/regional`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: validKeywords,
          timeframe,
          resolution: 'COUNTRY'
        })
      });
      const regionalResult = await regionalResponse.json();
      if (regionalResult.data) {
        setRegionalData(regionalResult.data);
      }

      // Related topics
      const topicsResponse = await fetch(`${API_URL}/api/trends/related-topics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: validKeywords,
          timeframe
        })
      });
      const topicsResult = await topicsResponse.json();
      if (topicsResult.data) {
        setRelatedTopics(topicsResult.data);
      }

      // Related queries
      const queriesResponse = await fetch(`${API_URL}/api/trends/related-queries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: validKeywords,
          timeframe
        })
      });
      const queriesResult = await queriesResponse.json();
      if (queriesResult.data) {
        setRelatedQueries(queriesResult.data);
      }

    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu trends:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTrendingSearches = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_AI_SERVICE_URL || 'http://localhost:5000';
      const response = await fetch(`${API_URL}/api/trends/trending?country=US`);
      const data = await response.json();
      if (data.trending_searches) {
        setTrendingSearches(data.trending_searches);
      }
    } catch (error) {
      console.error('Lỗi khi lấy trending searches:', error);
    }
  };

  useEffect(() => {
    if (activeView === 'trending') {
      fetchTrendingSearches();
    }
  }, [activeView]);

  return (
    <div className="min-h-screen bg-white">
      {/* Header giống Google Trends */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold">T</span>
              </div>
              <h1 className="text-xl font-normal text-gray-800">Google Trends</h1>
            </div>
          </div>
          <nav className="flex space-x-6">
            <button
              onClick={() => setActiveView('explore')}
              className={`text-sm font-medium px-3 py-2 rounded-md ${
                activeView === 'explore' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Khám phá
            </button>
            <button
              onClick={() => setActiveView('trending')}
              className={`text-sm font-medium px-3 py-2 rounded-md ${
                activeView === 'trending' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Xu hướng tìm kiếm
            </button>
            <button
              onClick={() => setActiveView('year-search')}
              className={`text-sm font-medium px-3 py-2 rounded-md ${
                activeView === 'year-search' 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Tìm kiếm của năm
            </button>
          </nav>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeView === 'explore' && (
          <div className="space-y-6">
            {/* Search Section giống Google Trends */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="space-y-4">
                {/* Keywords Input */}
                <div className="space-y-3">
                  {keywords.map((keyword, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={keyword}
                          onChange={(e) => updateKeyword(index, e.target.value)}
                          placeholder="Nhập thuật ngữ tìm kiếm"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-gray-800 pl-8"
                        />
                        <div
                          className="absolute left-2 top-3 w-4 h-4 rounded-full"
                          style={{ backgroundColor: keywordColors[index] }}
                        ></div>
                      </div>
                      {keywords.length > 1 && (
                        <button
                          onClick={() => removeKeyword(index)}
                          className="p-2 text-gray-400 hover:text-red-500 text-lg"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  
                  {keywords.length < 5 && (
                    <button
                      onClick={addKeyword}
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      <span>+ Thêm so sánh</span>
                    </button>
                  )}
                </div>

                {/* Filters giống Google Trends */}
                <div className="flex flex-wrap gap-4">
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="">Toàn thế giới</option>
                    <option value="VN">Việt Nam</option>
                    <option value="US">Hoa Kỳ</option>
                    <option value="GB">Vương quốc Anh</option>
                    <option value="JP">Nhật Bản</option>
                    <option value="KR">Hàn Quốc</option>
                    <option value="CN">Trung Quốc</option>
                  </select>

                  <select
                    value={timeframe}
                    onChange={(e) => setTimeframe(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    {timeframes.map(tf => (
                      <option key={tf.value} value={tf.value}>{tf.label}</option>
                    ))}
                  </select>

                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>

                  <button
                    onClick={searchTrends}
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Đang tải...' : 'Tìm kiếm'}
                  </button>
                </div>
              </div>
            </div>

            {/* Results */}
            {trendsData.length > 0 && (
              <div className="space-y-6">
                {/* Interest Over Time Chart */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">Mức độ quan tâm theo thời gian</h3>
                  <div className="h-96 flex items-center justify-center border border-gray-200 rounded-lg">
                    <div className="text-gray-500">
                      <p>Biểu đồ sẽ hiển thị ở đây</p>
                      <p className="text-sm">Dữ liệu: {trendsData.length} điểm</p>
                      <p className="text-sm">Từ khóa: {keywords.filter(k => k.trim() !== '').join(', ')}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Các số liệu biểu thị mức độ quan tâm tìm kiếm tương đối với điểm cao nhất trên biểu đồ cho khu vực và thời gian nhất định. Giá trị 100 là mức độ phổ biến cao nhất của thuật ngữ. Giá trị 50 nghĩa là thuật ngữ này có mức độ phổ biến bằng một nửa. Điểm số 0 nghĩa là không có đủ dữ liệu cho thuật ngữ này.
                  </p>
                </div>

                {/* Regional Interest giống Google Trends */}
                {regionalData.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Mức độ quan tâm theo vùng miền</h3>
                    <div className="space-y-2">
                      {regionalData.slice(0, 10).map((item, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                          <span className="text-gray-800">{item.region}</span>
                          <span className="text-blue-600 font-medium">{item[keywords.filter(k => k.trim() !== '')[0]] || 0}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Related Topics and Queries giống Google Trends */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Related Topics */}
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Chủ đề liên quan</h3>
                    {Object.keys(relatedTopics).map(keyword => (
                      <div key={keyword} className="space-y-2">
                        <h4 className="font-medium text-gray-700">{keyword}</h4>
                        {relatedTopics[keyword]?.top?.slice(0, 5).map((topic: any, index: number) => (
                          <div key={index} className="flex justify-between py-1">
                            <span className="text-sm text-gray-600">{topic.topic}</span>
                            <span className="text-sm text-blue-600">{topic.value}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Related Queries */}
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Truy vấn liên quan</h3>
                    {Object.keys(relatedQueries).map(keyword => (
                      <div key={keyword} className="space-y-2">
                        <h4 className="font-medium text-gray-700">{keyword}</h4>
                        {relatedQueries[keyword]?.top?.slice(0, 5).map((query: any, index: number) => (
                          <div key={index} className="flex justify-between py-1">
                            <span className="text-sm text-gray-600">{query.query}</span>
                            <span className="text-sm text-blue-600">{query.value}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Trending Searches Tab */}
        {activeView === 'trending' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-2xl font-medium text-gray-800 mb-4">Xu hướng tìm kiếm hằng ngày</h2>
              <p className="text-gray-600 mb-6">Xem các tìm kiếm phổ biến nhất trong ngày tại Hoa Kỳ</p>
              
              <div className="grid gap-4">
                {trendingSearches.slice(0, 20).map((search, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <span className="text-lg font-medium text-gray-500 w-8">{index + 1}</span>
                    <span className="text-gray-800">{search}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Year Search Tab */}
        {activeView === 'year-search' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-2xl font-medium text-gray-800 mb-4">Tìm kiếm của năm</h2>
              <p className="text-gray-600 mb-6">Khám phá những xu hướng nổi bật nhất trong năm 2024</p>
              
              <div className="text-center py-12">
                <div className="text-gray-500">
                  <p className="text-lg mb-2">🚧 Chức năng đang được phát triển</p>
                  <p>Sắp ra mắt những xu hướng tìm kiếm hàng đầu của năm!</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
