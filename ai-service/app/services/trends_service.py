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
