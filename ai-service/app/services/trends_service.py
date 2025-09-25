from pytrends.request import TrendReq
import pandas as pd
import logging
from typing import List, Dict, Any
import time
import random

class TrendsService:
    def __init__(self):
        self.pytrends = None
        self._initialize_pytrends()
    
    def _initialize_pytrends(self):
        """Initialize pytrends with retry logic"""
        try:
            self.pytrends = TrendReq(hl='en-US', tz=360)
        except Exception as e:
            logging.error(f"Failed to initialize pytrends: {str(e)}")
            self.pytrends = None
    
    def _retry_request(self, func, *args, **kwargs):
        """Retry mechanism for pytrends requests"""
        max_retries = 3
        for attempt in range(max_retries):
            try:
                if not self.pytrends:
                    self._initialize_pytrends()
                
                return func(*args, **kwargs)
            except Exception as e:
                logging.warning(f"Attempt {attempt + 1} failed: {str(e)}")
                if attempt < max_retries - 1:
                    time.sleep(random.uniform(1, 3))
                else:
                    raise e
    
    def get_interest_over_time(self, keywords: List[str], timeframe: str = 'today 12-m', geo: str = '') -> Dict[str, Any]:
        """Get interest over time for keywords"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo=geo, gprop='')
                return self.pytrends.interest_over_time()
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'keywords': keywords}
            
            # Remove 'isPartial' column if it exists
            if 'isPartial' in df.columns:
                df = df.drop('isPartial', axis=1)
            
            # Convert to JSON-friendly format
            data = []
            for index, row in df.iterrows():
                data_point = {
                    'date': index.strftime('%Y-%m-%d'),
                    'timestamp': int(index.timestamp()),
                }
                for keyword in keywords:
                    if keyword in row:
                        data_point[keyword] = int(row[keyword])
                data.append(data_point)
            
            return {
                'data': data,
                'keywords': keywords,
                'timeframe': timeframe,
                'geo': geo
            }
            
        except Exception as e:
            logging.error(f"Error getting interest over time: {str(e)}")
            return {'error': str(e), 'data': [], 'keywords': keywords}
    
    def get_related_topics(self, keywords: List[str], timeframe: str = 'today 12-m', geo: str = '') -> Dict[str, Any]:
        """Get related topics and queries"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo=geo, gprop='')
                return {
                    'topics': self.pytrends.related_topics(),
                    'queries': self.pytrends.related_queries()
                }
            
            result = self._retry_request(_get_data)
            
            # Process related topics
            related_data = {}
            for keyword in keywords:
                related_data[keyword] = {
                    'topics': {
                        'top': [],
                        'rising': []
                    },
                    'queries': {
                        'top': [],
                        'rising': []
                    }
                }
                
                # Process topics
                if keyword in result['topics']:
                    for topic_type in ['top', 'rising']:
                        if result['topics'][keyword][topic_type] is not None:
                            topics_df = result['topics'][keyword][topic_type]
                            related_data[keyword]['topics'][topic_type] = topics_df.to_dict('records')
                
                # Process queries
                if keyword in result['queries']:
                    for query_type in ['top', 'rising']:
                        if result['queries'][keyword][query_type] is not None:
                            queries_df = result['queries'][keyword][query_type]
                            related_data[keyword]['queries'][query_type] = queries_df.to_dict('records')
            
            return {
                'data': related_data,
                'keywords': keywords,
                'timeframe': timeframe,
                'geo': geo
            }
            
        except Exception as e:
            logging.error(f"Error getting related topics: {str(e)}")
            return {'error': str(e), 'data': {}, 'keywords': keywords}
    
    def get_interest_by_region(self, keywords: List[str], timeframe: str = 'today 12-m', resolution: str = 'COUNTRY') -> Dict[str, Any]:
        """Get geographic distribution of interest"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo='', gprop='')
                return self.pytrends.interest_by_region(resolution=resolution, inc_low_vol=True, inc_geo_code=True)
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'keywords': keywords}
            
            # Convert to JSON-friendly format
            data = []
            for index, row in df.iterrows():
                geo_data = {
                    'geoName': index,
                    'geoCode': row.get('geoCode', ''),
                }
                for keyword in keywords:
                    if keyword in row:
                        geo_data[keyword] = int(row[keyword])
                data.append(geo_data)
            
            return {
                'data': data,
                'keywords': keywords,
                'timeframe': timeframe,
                'resolution': resolution
            }
            
        except Exception as e:
            logging.error(f"Error getting interest by region: {str(e)}")
            return {'error': str(e), 'data': [], 'keywords': keywords}
    
    def get_trending_searches(self, pn: str = 'p1', hl: str = 'en', tz: str = '-420') -> Dict[str, Any]:
        """Get trending searches by country"""
        try:
            def _get_data():
                return self.pytrends.trending_searches(pn=pn)
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'country': pn}
            
            # Convert to list of trending searches
            trending_list = df[0].tolist()  # First column contains the trending searches
            
            return {
                'data': trending_list,
                'country': pn,
                'language': hl,
                'timezone': tz
            }
            
        except Exception as e:
            logging.error(f"Error getting trending searches: {str(e)}")
            return {'error': str(e), 'data': [], 'country': pn}
    
    def get_realtime_trending_searches(self, pn: str = 'US', cat: str = 'all') -> Dict[str, Any]:
        """Get real-time trending searches"""
        try:
            def _get_data():
                return self.pytrends.realtime_trending_searches(pn=pn, cat=cat, count=20)
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'country': pn, 'category': cat}
            
            # Convert to JSON-friendly format
            data = df.to_dict('records')
            
            return {
                'data': data,
                'country': pn,
                'category': cat
            }
            
        except Exception as e:
            logging.error(f"Error getting realtime trending searches: {str(e)}")
            return {'error': str(e), 'data': [], 'country': pn, 'category': cat}
    
    def get_regional_interest(self, keywords: List[str], timeframe: str = 'today 12-m', resolution: str = 'COUNTRY') -> Dict[str, Any]:
        """Get interest by region for keywords"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo='', gprop='')
                return self.pytrends.interest_by_region(resolution=resolution)
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'keywords': keywords, 'resolution': resolution}
            
            # Convert to JSON format with regional data
            data = []
            for region, row in df.iterrows():
                entry = {'region': region}
                for keyword in keywords:
                    entry[keyword] = int(row[keyword]) if pd.notna(row[keyword]) else 0
                data.append(entry)
            
            # Sort by first keyword value
            if keywords:
                data = sorted(data, key=lambda x: x[keywords[0]], reverse=True)
            
            return {
                'data': data,
                'keywords': keywords,
                'timeframe': timeframe,
                'resolution': resolution
            }
            
        except Exception as e:
            logging.error(f"Error getting regional interest: {str(e)}")
            return {'error': str(e), 'data': [], 'keywords': keywords, 'resolution': resolution}
    
    def get_related_topics(self, keywords: List[str], timeframe: str = 'today 12-m') -> Dict[str, Any]:
        """Get related topics for keywords"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo='', gprop='')
                return self.pytrends.related_topics()
            
            related_topics = self._retry_request(_get_data)
            
            result = {
                'keywords': keywords,
                'timeframe': timeframe,
                'data': {}
            }
            
            for keyword in keywords:
                if keyword in related_topics:
                    keyword_data = related_topics[keyword]
                    result['data'][keyword] = {
                        'rising': [],
                        'top': []
                    }
                    
                    if keyword_data['rising'] is not None:
                        rising_data = keyword_data['rising'].head(10)
                        for _, row in rising_data.iterrows():
                            result['data'][keyword]['rising'].append({
                                'topic': row['topic_title'],
                                'value': row['value']
                            })
                    
                    if keyword_data['top'] is not None:
                        top_data = keyword_data['top'].head(10)
                        for _, row in top_data.iterrows():
                            result['data'][keyword]['top'].append({
                                'topic': row['topic_title'],
                                'value': int(row['value']) if pd.notna(row['value']) else 0
                            })
            
            return result
            
        except Exception as e:
            logging.error(f"Error getting related topics: {str(e)}")
            return {'error': str(e), 'keywords': keywords, 'data': {}}
    
    def get_related_queries(self, keywords: List[str], timeframe: str = 'today 12-m') -> Dict[str, Any]:
        """Get related queries for keywords"""
        try:
            def _get_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo='', gprop='')
                return self.pytrends.related_queries()
            
            related_queries = self._retry_request(_get_data)
            
            result = {
                'keywords': keywords,
                'timeframe': timeframe,
                'data': {}
            }
            
            for keyword in keywords:
                if keyword in related_queries:
                    keyword_data = related_queries[keyword]
                    result['data'][keyword] = {
                        'rising': [],
                        'top': []
                    }
                    
                    if keyword_data['rising'] is not None:
                        rising_data = keyword_data['rising'].head(10)
                        for _, row in rising_data.iterrows():
                            result['data'][keyword]['rising'].append({
                                'query': row['query'],
                                'value': row['value']
                            })
                    
                    if keyword_data['top'] is not None:
                        top_data = keyword_data['top'].head(10)
                        for _, row in top_data.iterrows():
                            result['data'][keyword]['top'].append({
                                'query': row['query'],
                                'value': int(row['value']) if pd.notna(row['value']) else 0
                            })
            
            return result
            
        except Exception as e:
            logging.error(f"Error getting related queries: {str(e)}")
            return {'error': str(e), 'keywords': keywords, 'data': {}}
    
    def get_top_charts(self, year: int = 2023, geo: str = 'US', cat: int = 0) -> Dict[str, Any]:
        """Get top charts for a specific year"""
        try:
            def _get_data():
                return self.pytrends.top_charts(year, hl='en-US', tz=300, geo=geo)
            
            df = self._retry_request(_get_data)
            
            if df.empty:
                return {'data': [], 'year': year, 'country': geo, 'category': cat}
            
            # Convert to JSON format
            data = []
            for _, row in df.head(20).iterrows():
                data.append({
                    'title': row['title'],
                    'description': row.get('description', ''),
                    'link': row.get('link', '')
                })
            
            return {
                'data': data,
                'year': year,
                'country': geo,
                'category': cat
            }
            
        except Exception as e:
            logging.error(f"Error getting top charts: {str(e)}")
            return {'error': str(e), 'data': [], 'year': year, 'country': geo, 'category': cat}
    
    def get_keyword_suggestions(self, keyword: str) -> Dict[str, Any]:
        """Get keyword suggestions"""
        try:
            def _get_data():
                return self.pytrends.suggestions(keyword=keyword)
            
            suggestions = self._retry_request(_get_data)
            
            if not suggestions:
                return {'data': [], 'keyword': keyword}
            
            # Format suggestions
            data = []
            for suggestion in suggestions[:20]:
                data.append({
                    'title': suggestion.get('title', ''),
                    'type': suggestion.get('type', ''),
                    'mid': suggestion.get('mid', '')
                })
            
            return {
                'data': data,
                'keyword': keyword
            }
            
        except Exception as e:
            logging.error(f"Error getting keyword suggestions: {str(e)}")
            return {'error': str(e), 'data': [], 'keyword': keyword}
    
    def compare_keywords(self, keywords: List[str], timeframe: str = 'today 12-m', geo: str = '') -> Dict[str, Any]:
        """Compare multiple keywords with comprehensive data"""
        try:
            if len(keywords) > 5:
                return {'error': 'Maximum 5 keywords allowed for comparison', 'keywords': keywords}
            
            def _get_interest_data():
                self.pytrends.build_payload(keywords, cat=0, timeframe=timeframe, geo=geo, gprop='')
                return self.pytrends.interest_over_time()
            
            def _get_regional_data():
                return self.pytrends.interest_by_region(resolution='COUNTRY')
            
            # Get interest over time data
            interest_data = self._retry_request(_get_interest_data)
            
            result = {
                'keywords': keywords,
                'timeframe': timeframe,
                'geo': geo,
                'comparison': {
                    'interest_over_time': [],
                    'regional_data': [],
                    'summary': {}
                }
            }
            
            # Process interest over time
            if not interest_data.empty:
                if 'isPartial' in interest_data.columns:
                    interest_data = interest_data.drop('isPartial', axis=1)
                
                for date, row in interest_data.iterrows():
                    entry = {'date': date.strftime('%Y-%m-%d')}
                    for keyword in keywords:
                        entry[keyword] = int(row[keyword]) if pd.notna(row[keyword]) else 0
                    result['comparison']['interest_over_time'].append(entry)
                
                # Calculate summary stats
                for keyword in keywords:
                    if keyword in interest_data.columns:
                        series = interest_data[keyword]
                        result['comparison']['summary'][keyword] = {
                            'average': float(series.mean()),
                            'max': int(series.max()),
                            'min': int(series.min()),
                            'trend': 'rising' if series.iloc[-5:].mean() > series.iloc[:5].mean() else 'falling'
                        }
            
            # Get regional data
            try:
                regional_data = self._retry_request(_get_regional_data)
                if not regional_data.empty:
                    for region, row in regional_data.head(20).iterrows():
                        entry = {'region': region}
                        for keyword in keywords:
                            entry[keyword] = int(row[keyword]) if pd.notna(row[keyword]) else 0
                        result['comparison']['regional_data'].append(entry)
            except Exception as e:
                logging.warning(f"Could not fetch regional data: {str(e)}")
            
            return result
            
        except Exception as e:
            logging.error(f"Error comparing keywords: {str(e)}")
            return {'error': str(e), 'keywords': keywords}
