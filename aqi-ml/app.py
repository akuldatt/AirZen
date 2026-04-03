from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np

from config import FLASK_PORT
from model import train_model, predict_aqi, get_feature_importance, load_model
from database import fetch_recent_data, fetch_training_data
from preprocessing import clean_data, engineer_features

app = Flask(__name__)
CORS(app)

# ── Health check ─────────────────────────────────────────────────────────────
@app.route('/health', methods=['GET'])
def health():
    return jsonify({ 'status': 'ok', 'service': 'AirZen ML' })

# ── Train model ───────────────────────────────────────────────────────────────
@app.route('/train', methods=['POST'])
def train():
    """
    Train the AQI prediction model using data from MySQL.
    Call this endpoint after collecting enough data.
    """
    try:
        model, accuracy = train_model()
        if model is None:
            return jsonify({
                'success': False,
                'message': 'Not enough data to train. Search more cities first.'
            }), 400

        return jsonify({
            'success':  True,
            'message':  'Model trained successfully',
            'accuracy': accuracy,
        })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── Predict AQI ───────────────────────────────────────────────────────────────
@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict AQI based on weather conditions.
    Body: { temperature, humidity, wind_speed, rainfall_1h,
            pressure, pm25, pm10, no2 }
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({ 'success': False,
                             'error': 'No input data provided' }), 400

        predicted, error = predict_aqi(data)
        if error:
            return jsonify({ 'success': False, 'error': error }), 400

        # Get AQI category
        category = get_aqi_category(predicted)

        return jsonify({
            'success':   True,
            'predicted': predicted,
            'category':  category['label'],
            'color':     category['color'],
            'message':   f'Predicted AQI: {predicted} ({category["label"]})',
        })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── Feature importance ────────────────────────────────────────────────────────
@app.route('/feature-importance', methods=['GET'])
def feature_importance():
    """
    Returns which weather factors affect AQI the most.
    Used for correlation analysis chart in frontend.
    """
    try:
        importance = get_feature_importance()
        if not importance:
            return jsonify({
                'success': False,
                'error':   'Model not trained yet.'
            }), 400

        # Format for frontend chart
        formatted = [
            {
                'factor':     key.replace('_', ' ').title(),
                'importance': round(val * 100, 2),
                'direction':  get_factor_direction(key),
            }
            for key, val in importance.items()
        ]

        return jsonify({ 'success': True, 'data': formatted })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── Correlation analysis ──────────────────────────────────────────────────────
@app.route('/correlation', methods=['GET'])
def correlation():
    """
    Pearson correlation between weather factors and AQI.
    Shows which factors increase or decrease AQI.
    """
    try:
        city = request.args.get('city', None)
        df   = fetch_recent_data(city=city, limit=500)

        if df.empty or len(df) < 5:
            return jsonify({
                'success': False,
                'error':   'Not enough data for correlation analysis.'
            }), 400

        df = clean_data(df)

        factors = ['temperature', 'humidity', 'wind_speed', 'rainfall_1h', 'pressure']
        result  = []

        for factor in factors:
            if factor not in df.columns:
                continue
            # Pearson correlation
            corr = df['aqi_value'].corr(df[factor])
            if pd.isna(corr):
                continue

            result.append({
                'factor':    factor.replace('_', ' ').title(),
                'key':       factor,
                'r':         round(corr, 3),
                'impact':    get_impact_level(abs(corr)),
                'direction': 'positive' if corr > 0 else 'negative',
            })

        # Sort by absolute correlation
        result.sort(key=lambda x: abs(x['r']), reverse=True)

        # Generate insight
        if result:
            top = result[0]
            direction_text = 'increases' if top['direction'] == 'positive' else 'reduces'
            insight = (
                f"{top['factor']} has the strongest effect — "
                f"it {direction_text} AQI the most."
            )
        else:
            insight = 'Not enough data for insights yet.'

        return jsonify({
            'success':      True,
            'data':         result,
            'insight':      insight,
            'total_rows':   len(df),
        })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── AQI Statistics ────────────────────────────────────────────────────────────
@app.route('/stats', methods=['GET'])
def stats():
    """
    AQI statistics for a city — mean, max, min, trend.
    """
    try:
        city = request.args.get('city', None)
        df   = fetch_recent_data(city=city, limit=100)

        if df.empty:
            return jsonify({
                'success': False,
                'error':   'No data available.'
            }), 400

        df = clean_data(df)

        stats_data = {
            'count':   len(df),
            'mean':    round(df['aqi_value'].mean(), 1),
            'max':     int(df['aqi_value'].max()),
            'min':     int(df['aqi_value'].min()),
            'std':     round(df['aqi_value'].std(), 1),
            'city':    city or 'All cities',
        }

        # Category distribution
        cats = {
            'Good':       int((df['aqi_value'] <= 50).sum()),
            'Moderate':   int(((df['aqi_value'] > 50)  & (df['aqi_value'] <= 100)).sum()),
            'Unhealthy':  int(((df['aqi_value'] > 100) & (df['aqi_value'] <= 200)).sum()),
            'Very Poor':  int(((df['aqi_value'] > 200) & (df['aqi_value'] <= 300)).sum()),
            'Hazardous':  int((df['aqi_value'] > 300).sum()),
        }
        stats_data['categories'] = cats

        return jsonify({ 'success': True, 'data': stats_data })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── Model status ──────────────────────────────────────────────────────────────
@app.route('/model-status', methods=['GET'])
def model_status():
    """Check if model is trained and ready"""
    try:
        model, scaler, features = load_model()
        if model is None:
            return jsonify({
                'success':   True,
                'trained':   False,
                'message':   'Model not trained yet.',
            })
        return jsonify({
            'success':  True,
            'trained':  True,
            'features': features,
            'message':  'Model is ready for predictions.',
        })
    except Exception as e:
        return jsonify({ 'success': False, 'error': str(e) }), 500

# ── Helper functions ──────────────────────────────────────────────────────────
def get_aqi_category(aqi):
    if aqi <= 50:
        return { 'label': 'Good',                          'color': '#00e400' }
    elif aqi <= 100:
        return { 'label': 'Moderate',                      'color': '#e6c800' }
    elif aqi <= 150:
        return { 'label': 'Unhealthy for Sensitive Groups', 'color': '#ff7e00' }
    elif aqi <= 200:
        return { 'label': 'Unhealthy',                     'color': '#ff0000' }
    elif aqi <= 300:
        return { 'label': 'Very Unhealthy',                'color': '#8f3f97' }
    else:
        return { 'label': 'Hazardous',                     'color': '#7e0023' }

def get_impact_level(r):
    if r >= 0.7:  return 'high'
    if r >= 0.4:  return 'medium'
    return 'low'

def get_factor_direction(key):
    # Based on domain knowledge
    negative = ['wind_speed', 'rainfall_1h', 'high_wind', 'is_raining']
    return 'negative' if key in negative else 'positive'

# ── Run ───────────────────────────────────────────────────────────────────────
if __name__ == '__main__':
    print(f"🚀 AirZen ML Service → http://localhost:{FLASK_PORT}")
    print(f"📊 Endpoints:")
    print(f"   POST /train")
    print(f"   POST /predict")
    print(f"   GET  /correlation")
    print(f"   GET  /feature-importance")
    print(f"   GET  /stats")
    print(f"   GET  /model-status")
    app.run(
        host='0.0.0.0',
        port=FLASK_PORT,
        debug=True
    )