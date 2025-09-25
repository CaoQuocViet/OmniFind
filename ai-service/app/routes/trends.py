from flask import Blueprint, request, jsonify
from app.services.trends_service import TrendsService
from app.utils.helpers import validate_request_data
import logging

trends_bp = Blueprint('trends', __name__)
trends_service = TrendsService()

@trends_bp.route('/analyze', methods=['POST'])
def analyze_trends():
    """Analyze trends for given keywords using pytrends"""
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
        logging.error(f"Error in analyze_trends: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/related', methods=['POST'])
def get_related_topics():
    """Get related topics and queries for keywords"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        timeframe = data.get('timeframe', 'today 12-m')
        geo = data.get('geo', '')
        
        if not keywords:
            return jsonify({'error': 'Keywords are required'}), 400
            
        result = trends_service.get_related_topics(keywords, timeframe, geo)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_related_topics: {str(e)}")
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

@trends_bp.route('/suggestions', methods=['GET'])
def get_suggestions():
    """Get trending searches and suggestions"""
    try:
        pn = request.args.get('pn', 'p1')  # country code
        hl = request.args.get('hl', 'en')  # language
        tz = request.args.get('tz', '-420')  # timezone
        
        result = trends_service.get_trending_searches(pn, hl, tz)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_suggestions: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@trends_bp.route('/realtime', methods=['GET'])
def get_realtime_trends():
    """Get real-time trending searches"""
    try:
        pn = request.args.get('pn', 'US')
        cat = request.args.get('cat', 'all')
        
        result = trends_service.get_realtime_trending_searches(pn, cat)
        return jsonify(result), 200
        
    except Exception as e:
        logging.error(f"Error in get_realtime_trends: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500
