from typing import Dict, Any, List
import re
import time

def validate_request_data(data: Dict[str, Any]) -> bool:
    """Validate incoming request data"""
    if not isinstance(data, dict):
        return False
    
    keywords = data.get('keywords', [])
    if not isinstance(keywords, list) or len(keywords) == 0:
        return False
    
    # Validate keywords
    for keyword in keywords:
        if not isinstance(keyword, str) or len(keyword.strip()) == 0:
            return False
        if len(keyword) > 100:  # Max keyword length
            return False
    
    return True

def sanitize_keyword(keyword: str) -> str:
    """Sanitize keyword for safe processing"""
    # Remove special characters but keep spaces, hyphens, and underscores
    sanitized = re.sub(r'[^\w\s\-_]', '', keyword)
    return sanitized.strip()

def validate_timeframe(timeframe: str) -> bool:
    """Validate timeframe parameter"""
    valid_timeframes = [
        'now 1-H', 'now 4-H', 'now 1-d', 'now 7-d',
        'today 1-m', 'today 3-m', 'today 12-m',
        'today 5-y', 'all'
    ]
    
    # Also allow custom date ranges (YYYY-MM-DD YYYY-MM-DD)
    date_range_pattern = r'^\d{4}-\d{2}-\d{2} \d{4}-\d{2}-\d{2}$'
    
    return timeframe in valid_timeframes or re.match(date_range_pattern, timeframe)

def validate_geo_code(geo: str) -> bool:
    """Validate geo code parameter"""
    if not geo:
        return True  # Empty geo is valid (worldwide)
    
    # Should be 2-letter country code or region code
    return re.match(r'^[A-Z]{2}(-[A-Z0-9]+)?$', geo.upper())

def format_response_error(error_message: str, status_code: int = 500) -> tuple:
    """Format error response"""
    return {
        'error': error_message,
        'status': 'error',
        'timestamp': int(time.time())
    }, status_code

def safe_int_conversion(value: Any, default: int = 0) -> int:
    """Safely convert value to integer"""
    try:
        return int(value)
    except (ValueError, TypeError):
        return default

def clean_dataframe_for_json(df) -> List[Dict[str, Any]]:
    """Clean pandas DataFrame for JSON serialization"""
    if df is None or df.empty:
        return []
    
    # Replace NaN with None/null
    df = df.fillna(None)
    
    # Convert to records
    return df.to_dict('records')

def rate_limit_key(request) -> str:
    """Generate rate limit key based on IP"""
    return f"rate_limit:{request.remote_addr}"
