"""
AirZen Data Pipeline
====================
1. Loads Kaggle India AQI dataset (2015-2020)
2. Cleans and normalizes it
3. Generates synthetic data up to TODAY automatically
4. Imports everything into MySQL with correct dates
5. Retrains ML model with enriched dataset

Run: python data_pipeline.py
"""

import pandas as pd
import numpy as np
import mysql.connector
from datetime import datetime, timedelta
import os
import requests
import io
from config import DB_CONFIG

# ── Constants ─────────────────────────────────────────────────────────────────

TODAY      = datetime.now().date()
START_DATE = datetime(2021, 1, 1).date()

print(f"📅 Generating data from {START_DATE} to {TODAY}")

KAGGLE_URL = "https://raw.githubusercontent.com/dsrscientist/dataset1/master/air-quality-data-in-india/city_day.csv"

INDIAN_CITIES = [
    'Delhi',     'Mumbai',    'Bangalore', 'Chennai',   'Kolkata',
    'Hyderabad', 'Pune',      'Ahmedabad', 'Jaipur',    'Lucknow',
    'Kanpur',    'Nagpur',    'Indore',    'Bhopal',    'Patna',
    'Dehradun',  'Chandigarh','Amritsar',  'Surat',     'Vadodara',
]

SEASONAL_PATTERN = {
    1:  1.8,   # January  — worst (winter fog)
    2:  1.6,   # February — high
    3:  1.3,   # March    — moderate
    4:  1.1,   # April    — moderate
    5:  1.0,   # May      — baseline
    6:  0.85,  # June     — improving (pre-monsoon)
    7:  0.70,  # July     — lowest (heavy rain)
    8:  0.72,  # August   — low
    9:  0.78,  # September— improving
    10: 1.1,   # October  — worsening (Diwali)
    11: 1.6,   # November — high (crop burning)
    12: 1.9,   # December — worst (cold + trapped pollution)
}

CITY_BASE_AQI = {
    'Delhi':      180, 'Kanpur':     170, 'Patna':      165,
    'Lucknow':    155, 'Kolkata':    140, 'Mumbai':     120,
    'Hyderabad':  110, 'Ahmedabad':  115, 'Jaipur':     120,
    'Indore':     105, 'Bhopal':     100, 'Nagpur':      95,
    'Surat':       95, 'Vadodara':    90, 'Pune':        85,
    'Chandigarh':  90, 'Amritsar':   110, 'Chennai':     75,
    'Bangalore':   70, 'Dehradun':    65,
}

YEAR_MULT = {
    2021: 1.00, 2022: 1.05, 2023: 1.08,
    2024: 1.06, 2025: 1.02, 2026: 0.98,
}


# ── Step 1: Load Kaggle dataset ───────────────────────────────────────────────

def load_kaggle_data():
    print("\n📥 Loading Kaggle India AQI dataset...")
    local_path = 'data/city_day.csv'

    if os.path.exists(local_path):
        print(f"   Found local file: {local_path}")
        df = pd.read_csv(local_path)
        print(f"   ✅ Loaded {len(df)} rows")
        return df

    print("   Downloading from GitHub mirror...")
    try:
        response = requests.get(KAGGLE_URL, timeout=30)
        if response.status_code == 200:
            df = pd.read_csv(io.StringIO(response.text))
            os.makedirs('data', exist_ok=True)
            df.to_csv(local_path, index=False)
            print(f"   ✅ Downloaded {len(df)} rows")
            return df
    except Exception as e:
        print(f"   ⚠️  Download failed: {e}")

    print("   ℹ️  Using synthetic data only")
    return None


# ── Step 2: Clean Kaggle data ─────────────────────────────────────────────────

def clean_kaggle_data(df):
    if df is None:
        return None

    print("\n🧹 Cleaning Kaggle dataset...")
    print(f"   Original shape: {df.shape}")

    col_map = {
        'City':'city', 'Date':'date', 'PM2.5':'pm25',
        'PM10':'pm10', 'NO2':'no2',  'SO2':'so2',
        'CO':'co',     'O3':'o3',    'AQI':'aqi_value',
    }
    df = df.rename(columns={k:v for k,v in col_map.items() if k in df.columns})

    keep = ['city','date','aqi_value','pm25','pm10','no2','so2','co','o3']
    df   = df[[c for c in keep if c in df.columns]]

    df['date'] = pd.to_datetime(df['date'], errors='coerce')
    df = df.dropna(subset=['date','aqi_value'])
    df = df[(df['aqi_value'] >= 0) & (df['aqi_value'] <= 500)]

    for col in ['pm25','pm10','no2','so2','co','o3']:
        if col in df.columns:
            df[col] = df[col].fillna(0).clip(lower=0)

    df = df.drop_duplicates(subset=['city','date']).reset_index(drop=True)
    print(f"   Cleaned shape: {df.shape}")
    return df


# ── Step 3: Generate synthetic data up to TODAY ───────────────────────────────

def generate_synthetic_data(historical_df=None):
    # Always generate up to today's date automatically
    end_date   = TODAY
    start_date = START_DATE

    total_days = (end_date - start_date).days + 1
    print(f"\n🤖 Generating synthetic data...")
    print(f"   From: {start_date}")
    print(f"   To:   {end_date} (today)")
    print(f"   Days: {total_days}")
    print(f"   Cities: {len(INDIAN_CITIES)}")
    print(f"   Estimated records: {total_days * len(INDIAN_CITIES):,}")

    records = []

    for city in INDIAN_CITIES:
        base_aqi = CITY_BASE_AQI.get(city, 100)

        if historical_df is not None and city in historical_df['city'].values:
            city_hist = historical_df[historical_df['city'] == city]
            if len(city_hist) > 10:
                base_aqi = city_hist['aqi_value'].median()

        current_date = start_date
        while current_date <= end_date:
            month       = current_date.month
            year        = current_date.year
            season_mult = SEASONAL_PATTERN[month]
            year_mult   = YEAR_MULT.get(year, 1.0)
            daily_noise = np.random.uniform(0.85, 1.15)

            # Special events
            diwali_boost = 1.0
            if month == 10 and 20 <= current_date.day <= 25:
                diwali_boost = 1.5
            if month == 11 and 1 <= current_date.day <= 10:
                diwali_boost = 1.3

            aqi = base_aqi * season_mult * year_mult * daily_noise * diwali_boost
            aqi = max(5, min(500, round(aqi)))

            temp     = generate_temperature(month, city)
            humidity = generate_humidity(month, aqi)
            wind     = generate_wind(month, aqi)
            rain     = generate_rainfall(month)
            pressure = round(np.random.uniform(1008, 1018), 1)

            pm25 = round(aqi * np.random.uniform(0.55, 0.75), 2)
            pm10 = round(aqi * np.random.uniform(0.85, 1.15), 2)
            no2  = round(aqi * np.random.uniform(0.15, 0.25), 2)
            so2  = round(aqi * np.random.uniform(0.05, 0.12), 2)
            co   = round(aqi * np.random.uniform(0.008, 0.015), 3)
            o3   = round(aqi * np.random.uniform(0.10, 0.20), 2)

            # Use actual date as createdAt — this is the KEY fix
            record_datetime = datetime.combine(current_date, datetime.min.time())

            records.append({
                'city':             city,
                'date':             record_datetime,
                'aqi_value':        aqi,
                'pm25':             pm25,
                'pm10':             pm10,
                'no2':              no2,
                'so2':              so2,
                'co':               co,
                'o3':               o3,
                'temperature':      temp,
                'humidity':         humidity,
                'wind_speed':       wind,
                'rainfall_1h':      rain,
                'pressure':         pressure,
                'source':           'synthetic',
            })

            current_date += timedelta(days=1)

    df = pd.DataFrame(records)
    print(f"   ✅ Generated {len(df):,} synthetic records")
    return df


# ── Weather generation helpers ────────────────────────────────────────────────

def generate_temperature(month, city):
    base_temps = {
        1:8, 2:12, 3:18, 4:26, 5:32, 6:35,
        7:30, 8:29, 9:28, 10:24, 11:16, 12:10
    }
    south = ['Chennai', 'Bangalore', 'Hyderabad']
    adj   = 5 if city in south else 0
    base  = base_temps[month] + adj
    return round(base + np.random.uniform(-3, 3), 1)

def generate_humidity(month, aqi):
    base_h = {
        1:60, 2:55, 3:45, 4:35, 5:35, 6:55,
        7:80, 8:82, 9:75, 10:60, 11:58, 12:62
    }
    base     = base_h[month]
    aqi_bonus = min(20, aqi / 20)
    return round(min(95, base + aqi_bonus + np.random.uniform(-8, 8)), 1)

def generate_wind(month, aqi):
    base = max(0.5, 6 - (aqi / 60) + np.random.uniform(-1, 2))
    return round(base, 1)

def generate_rainfall(month):
    rain_prob = {
        1:0.05, 2:0.05, 3:0.05, 4:0.05, 5:0.08,
        6:0.30, 7:0.70, 8:0.65, 9:0.40, 10:0.10,
        11:0.05, 12:0.05
    }
    if np.random.random() < rain_prob[month]:
        return round(np.random.uniform(0.5, 15), 1)
    return 0.0


# ── Step 4: Clean existing synthetic data ────────────────────────────────────

def clean_old_synthetic():
    print("\n🗑️  Removing old synthetic data...")
    conn   = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()

    cursor.execute("""
        DELETE p FROM pollutant_data p
        INNER JOIN aqi_snapshots a ON p.snapshot_id = a.id
        WHERE a.source = 'synthetic'
    """)
    cursor.execute("""
        DELETE w FROM weather_data w
        INNER JOIN aqi_snapshots a ON w.snapshot_id = a.id
        WHERE a.source = 'synthetic'
    """)
    cursor.execute("""
        DELETE FROM aqi_snapshots WHERE source = 'synthetic'
    """)

    conn.commit()
    cursor.close()
    conn.close()
    print("   ✅ Old synthetic data removed")


# ── Step 5: Insert into MySQL ─────────────────────────────────────────────────

def get_category(aqi):
    if aqi <= 50:   return 'Good'
    if aqi <= 100:  return 'Moderate'
    if aqi <= 150:  return 'Unhealthy for Sensitive Groups'
    if aqi <= 200:  return 'Unhealthy'
    if aqi <= 300:  return 'Very Unhealthy'
    return 'Hazardous'

def insert_to_mysql(df, batch_size=1000):
    print(f"\n💾 Inserting {len(df):,} records into MySQL...")
    conn     = mysql.connector.connect(**DB_CONFIG)
    cursor   = conn.cursor()
    inserted = 0
    errors   = 0
    now      = datetime.now()

    for i in range(0, len(df), batch_size):
        batch = df.iloc[i:i+batch_size]

        for _, row in batch.iterrows():
            try:
                # Use row date as createdAt — KEY for correct trend charts
                record_date = row['date']
                if not isinstance(record_date, datetime):
                    record_date = datetime.combine(record_date, datetime.min.time())

                cursor.execute("""
                    INSERT INTO aqi_snapshots
                      (city, lat, lon, aqi_value, category,
                       source, createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """, (
                    str(row['city']),
                    None, None,
                    int(row['aqi_value']),
                    get_category(int(row['aqi_value'])),
                    str(row.get('source','synthetic')),
                    record_date,   # ← actual date not now()
                    now,
                ))
                snap_id = cursor.lastrowid

                cursor.execute("""
                    INSERT INTO weather_data
                      (snapshot_id, temperature, humidity, wind_speed,
                       rainfall_1h, pressure, createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """, (
                    snap_id,
                    float(row.get('temperature', 25)),
                    float(row.get('humidity',    50)),
                    float(row.get('wind_speed',  3)),
                    float(row.get('rainfall_1h', 0)),
                    float(row.get('pressure',    1013)),
                    now, now,
                ))

                cursor.execute("""
                    INSERT INTO pollutant_data
                      (snapshot_id, pm25, pm10, no2, so2, co, o3,
                       createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """, (
                    snap_id,
                    float(row.get('pm25', 0)),
                    float(row.get('pm10', 0)),
                    float(row.get('no2',  0)),
                    float(row.get('so2',  0)),
                    float(row.get('co',   0)),
                    float(row.get('o3',   0)),
                    now, now,
                ))

                inserted += 1

            except Exception as e:
                errors += 1
                if errors <= 3:
                    print(f"   ⚠️  Error: {e}")

        conn.commit()
        pct = min(100, round((i+batch_size)/len(df)*100))
        print(f"   Progress: {pct}% ({min(i+batch_size, len(df)):,}/{len(df):,})")

    cursor.close()
    conn.close()
    print(f"\n   ✅ Inserted: {inserted:,}")
    print(f"   ❌ Errors:   {errors:,}")
    return inserted


# ── Step 6: Retrain model ─────────────────────────────────────────────────────

def retrain_model():
    print("\n🤖 Retraining ML model with enriched dataset...")
    from model import train_model
    model, accuracy = train_model()
    if model:
        print(f"   ✅ Model retrained! Accuracy: {accuracy}%")
    else:
        print("   ❌ Not enough data to retrain")
    return model


# ── Main ──────────────────────────────────────────────────────────────────────

if __name__ == '__main__':
    print("=" * 60)
    print("🌍 AirZen Data Pipeline")
    print(f"📅 Today: {TODAY}")
    print("=" * 60)

    # Step 1 — Remove old synthetic data
    clean_old_synthetic()

    # Step 2 — Load Kaggle data
    kaggle_df = load_kaggle_data()

    # Step 3 — Clean Kaggle data
    cleaned_df = clean_kaggle_data(kaggle_df)

    # Step 4 — Generate synthetic data up to TODAY
    synthetic_df = generate_synthetic_data(cleaned_df)

    # Step 5 — Combine datasets
    print("\n🔗 Combining datasets...")
    frames = [synthetic_df]

    if cleaned_df is not None:
        kaggle_insert = cleaned_df.copy()
        kaggle_insert['temperature'] = kaggle_insert.apply(
            lambda r: generate_temperature(r['date'].month, r['city']), axis=1
        )
        kaggle_insert['humidity'] = kaggle_insert.apply(
            lambda r: generate_humidity(r['date'].month, r['aqi_value']), axis=1
        )
        kaggle_insert['wind_speed'] = kaggle_insert.apply(
            lambda r: generate_wind(r['date'].month, r['aqi_value']), axis=1
        )
        kaggle_insert['rainfall_1h'] = kaggle_insert.apply(
            lambda r: generate_rainfall(r['date'].month), axis=1
        )
        kaggle_insert['pressure'] = 1013.0
        kaggle_insert['source']   = 'kaggle'
        frames.append(kaggle_insert)

    combined_df = pd.concat(frames, ignore_index=True)
    combined_df = combined_df.drop_duplicates(
        subset=['city','date']
    ).reset_index(drop=True)

    print(f"   Total records: {len(combined_df):,}")

    # Step 6 — Insert to MySQL
    total = insert_to_mysql(combined_df)

    # Step 7 — Retrain model
    retrain_model()

    print("\n" + "=" * 60)
    print(f"✅ Pipeline complete!")
    print(f"   Records added: {total:,}")
    print(f"   Data covers: {START_DATE} to {TODAY}")
    print(f"   Next run: will automatically update to that day's date")
    print("=" * 60)
    