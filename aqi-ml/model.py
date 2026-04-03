import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error
from sklearn.preprocessing import StandardScaler

from preprocessing import clean_data, engineer_features, prepare_features, get_feature_columns
from database import fetch_training_data

MODEL_PATH  = 'models/aqi_model.pkl'
SCALER_PATH = 'models/scaler.pkl'
FEATURES_PATH = 'models/features.pkl'

def train_model():
    """
    Full ML pipeline:
    1. Fetch data from MySQL
    2. Clean and preprocess
    3. Engineer features
    4. Train multiple models
    5. Pick best model
    6. Save to disk
    """
    print("\n🚀 Starting AQI model training...")
    print("=" * 50)

    # Step 1 — Fetch data
    df = fetch_training_data()

    if df.empty or len(df) < 10:
        print("⚠️  Not enough data to train model.")
        print("   Search more cities in the app first to collect data.")
        return None, 0

    # Step 2 — Clean data
    df = clean_data(df)

    # Step 3 — Engineer features
    df = engineer_features(df)

    # Step 4 — Prepare features
    X = prepare_features(df)
    y = df['aqi_value'].values

    print(f"\n📊 Training data: {len(X)} samples, {X.shape[1]} features")
    print(f"📊 Features: {list(X.columns)}")

    # Step 5 — Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    # Step 6 — Scale features
    scaler  = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled  = scaler.transform(X_test)

    # Step 7 — Train multiple models and pick best
    models = {
        'Random Forest':    RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        ),
        'Gradient Boosting': GradientBoostingRegressor(
            n_estimators=100,
            max_depth=5,
            learning_rate=0.1,
            random_state=42
        ),
        'Linear Regression': LinearRegression(),
    }

    best_model   = None
    best_mae     = float('inf')
    best_name    = ''
    results      = {}

    for name, model in models.items():
        model.fit(X_train_scaled, y_train)
        preds = model.predict(X_test_scaled)
        mae   = mean_absolute_error(y_test, preds)
        r2    = r2_score(y_test, preds)
        rmse  = np.sqrt(mean_squared_error(y_test, preds))

        results[name] = { 'mae': mae, 'r2': r2, 'rmse': rmse }
        print(f"\n📈 {name}:")
        print(f"   MAE:  {mae:.2f}")
        print(f"   R²:   {r2:.4f}")
        print(f"   RMSE: {rmse:.2f}")

        if mae < best_mae:
            best_mae   = mae
            best_model = model
            best_name  = name

    print(f"\n🏆 Best model: {best_name} (MAE: {best_mae:.2f})")

    # Step 8 — Save model + scaler + feature names
    os.makedirs('models', exist_ok=True)
    joblib.dump(best_model,        MODEL_PATH)
    joblib.dump(scaler,            SCALER_PATH)
    joblib.dump(list(X.columns),   FEATURES_PATH)

    accuracy = max(0, round((1 - best_mae/100) * 100, 1))
    print(f"✅ Model saved! Estimated accuracy: {accuracy}%")
    print("=" * 50)

    return best_model, accuracy

def load_model():
    """Load saved model from disk"""
    if not os.path.exists(MODEL_PATH):
        return None, None, None
    model    = joblib.load(MODEL_PATH)
    scaler   = joblib.load(SCALER_PATH)
    features = joblib.load(FEATURES_PATH)
    return model, scaler, features

def predict_aqi(weather_input):
    """
    Predict AQI for given weather conditions.
    weather_input: dict with temperature, humidity, wind_speed,
                   rainfall_1h, pressure, pm25, pm10, no2
    """
    model, scaler, features = load_model()

    if model is None:
        return None, "Model not trained yet. Please train first."

    # Build input dataframe
    df = pd.DataFrame([weather_input])

    # Engineer same features as training
    from preprocessing import engineer_features
    df = engineer_features(df)

    # Fill missing columns with 0
    for col in features:
        if col not in df.columns:
            df[col] = 0

    # Select same feature columns as training
    X = df[features].fillna(0)

    # Scale and predict
    X_scaled    = scaler.transform(X)
    predicted   = model.predict(X_scaled)[0]
    predicted   = max(0, min(500, round(predicted)))

    return predicted, None

def get_feature_importance():
    """Get feature importance from trained Random Forest model"""
    model, scaler, features = load_model()
    if model is None:
        return {}

    if hasattr(model, 'feature_importances_'):
        importance = model.feature_importances_
        result = dict(zip(features, importance.tolist()))
        # Sort by importance
        result = dict(
            sorted(result.items(), key=lambda x: x[1], reverse=True)
        )
        return result
    return {}