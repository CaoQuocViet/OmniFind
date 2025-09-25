from flask import Blueprint, request, jsonify
from app.services.trends_service import TrendsService
from app.utils.helpers import validate_request_data
import logging

trends_bp = Blueprint('trends', __name__)
trends_service = TrendsService()

@trends_bp.route('/interest', methods=['POST'])
def get_interest_over_time():
    """Get interest over time for keywords"""
    try:
        data = request.get_json()
        
        if not validate_request_data(data):
            return jsonify({'error': 'Invalid request data'}), 400
            
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        geo = data.get('geo', '')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_interest_over_time(keywords, timeframe, geo)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_interest_over_time: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/regional', methods=['POST'])
def get_regional_interest():
    """Get interest by region for keywords"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        resolution = data.get('resolution', 'COUNTRY')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_regional_interest(keywords, timeframe, resolution)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_regional_interest: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/related-topics', methods=['POST'])
def get_related_topics():
    """Get related topics for keywords"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_related_topics(keywords, timeframe)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_related_topics: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/related-queries', methods=['POST'])
def get_related_queries():
    """Get related queries for keywords"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_related_queries(keywords, timeframe)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_related_queries: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/geographic', methods=['POST'])
def get_geographic_data():
    """Get geographic distribution of search interest"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        resolution = data.get('resolution', 'COUNTRY')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_interest_by_region(keywords, timeframe, resolution)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_geographic_data: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/trending', methods=['GET'])
def get_trending_searches():
    """Get trending searches by country"""
    try:
        country = request.args.get('country', 'US')
        
        result = trends_service.get_trending_searches(pn=country)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_trending_searches: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/realtime-trending', methods=['GET'])
def get_realtime_trending():
    """Get real-time trending searches"""
    try:
        country = request.args.get('country', 'US')
        category = request.args.get('category', 'all')
        
        result = trends_service.get_realtime_trending_searches(pn=country, cat=category)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_realtime_trending: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/top-charts', methods=['GET'])
def get_top_charts():
    """Get top charts for a specific year"""
    try:
        year = int(request.args.get('year', 2023))
        country = request.args.get('country', 'US')
        category = int(request.args.get('category', 0))
        
        result = trends_service.get_top_charts(year, country, category)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_top_charts: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/suggestions', methods=['GET'])
def get_keyword_suggestions():
    """Get keyword suggestions"""
    try:
        keyword = request.args.get('keyword', '')
        
        if not keyword:
            return jsonify({'error': 'Keyword parameter is required'}), 400
            
        result = trends_service.get_keyword_suggestions(keyword)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_keyword_suggestions: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/compare', methods=['POST'])
def compare_keywords():
    """Compare multiple keywords with comprehensive data"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        geo = data.get('geo', '')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
        
        if len(keywords) > 5:
            return jsonify({'error': 'Maximum 5 keywords allowed for comparison'}), 400
            
        result = trends_service.compare_keywords(keywords, timeframe, geo)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in compare_keywords: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Google Trends API',
        'available_endpoints': [
            '/interest - Interest over time',
            '/regional - Regional interest data',
            '/related-topics - Related topics',
            '/related-queries - Related queries',
            '/trending - Trending searches',
            '/realtime-trending - Real-time trending',
            '/top-charts - Top charts by year',
            '/suggestions - Keyword suggestions',
            '/compare - Compare keywords'
        ]
    }), 200
