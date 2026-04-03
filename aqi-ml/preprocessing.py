import pandas as pd
import numpy as np

def clean_data(df):
    """
    Clean raw AQI + weather data.
    This is the data cleaning step of our data science pipeline.
    """
    if df.empty:
        print("❌ No data to clean")
        return df

    print(f"📊 Raw data shape: {df.shape}")

    # Step 1 — Drop rows where target (aqi_value) is missing
    df = df.dropna(subset=['aqi_value'])

    # Step 2 — Fill missing weather values with median
    weather_cols = ['temperature', 'humidity', 'wind_speed',
                    'rainfall_1h', 'pressure', 'visibility']
    for col in weather_cols:
        if col in df.columns:
            median_val = df[col].median()
            df[col]    = df[col].fillna(median_val)

    # Step 3 — Fill missing pollutant values with 0
    pollutant_cols = ['pm25', 'pm10', 'no2', 'so2', 'co', 'o3']
    for col in pollutant_cols:
        if col in df.columns:
            df[col] = df[col].fillna(0)

    # Step 4 — Remove outliers using IQR method
    # AQI must be between 0 and 500
    df = df[(df['aqi_value'] >= 0) & (df['aqi_value'] <= 500)]

    # Remove extreme temperature outliers
    if 'temperature' in df.columns:
        df = df[(df['temperature'] >= -20) & (df['temperature'] <= 60)]

    # Remove negative humidity/wind values
    if 'humidity' in df.columns:
        df = df[(df['humidity'] >= 0) & (df['humidity'] <= 100)]
    if 'wind_speed' in df.columns:
        df = df[df['wind_speed'] >= 0]

    # Step 5 — Remove duplicate rows
    df = df.drop_duplicates()

    # Step 6 — Reset index
    df = df.reset_index(drop=True)

    print(f"✅ Cleaned data shape: {df.shape}")
    print(f"📈 AQI range: {df['aqi_value'].min():.1f} - {df['aqi_value'].max():.1f}")
    print(f"📈 AQI mean:  {df['aqi_value'].mean():.1f}")

    return df

def engineer_features(df):
    """
    Create new features from existing data.
    Feature engineering improves model accuracy.
    """
    if df.empty:
        return df

    # Heat index — combines temperature and humidity
    if 'temperature' in df.columns and 'humidity' in df.columns:
        df['heat_index'] = (
            df['temperature'] * 0.5 +
            df['humidity']    * 0.3
        )

    # Wind chill effect — high wind disperses pollutants
    if 'wind_speed' in df.columns and 'temperature' in df.columns:
        df['wind_chill'] = df['temperature'] - (0.5 * df['wind_speed'])

    # Rain indicator — binary feature
    if 'rainfall_1h' in df.columns:
        df['is_raining'] = (df['rainfall_1h'] > 0).astype(int)

    # High wind indicator — wind > 5 m/s disperses pollution
    if 'wind_speed' in df.columns:
        df['high_wind'] = (df['wind_speed'] > 5).astype(int)

    # Season from month — affects AQI patterns
    if 'createdAt' in df.columns:
        df['createdAt'] = pd.to_datetime(df['createdAt'])
        df['month']     = df['createdAt'].dt.month
        df['hour']      = df['createdAt'].dt.hour
        # Winter = 1 (Nov-Feb), Summer = 2, Monsoon = 3
        df['season'] = df['month'].apply(
            lambda m: 1 if m in [11,12,1,2]
            else 3 if m in [6,7,8,9]
            else 2
        )

    print(f"✅ Features engineered: {df.shape[1]} columns")
    return df

def get_feature_columns():
    """
    Returns the list of feature columns used for training.
    Must match exactly when predicting.
    """
    return [
        'temperature',
        'humidity',
        'wind_speed',
        'rainfall_1h',
        'pressure',
        'pm25',
        'pm10',
        'no2',
        'heat_index',
        'wind_chill',
        'is_raining',
        'high_wind',
        'season',
    ]

def prepare_features(df):
    """
    Final preparation — select features and handle any
    remaining missing values.
    """
    feature_cols = get_feature_columns()

    # Only keep columns that exist in dataframe
    available = [c for c in feature_cols if c in df.columns]
    X = df[available].copy()

    # Fill any remaining NaN with 0
    X = X.fillna(0)

    return X