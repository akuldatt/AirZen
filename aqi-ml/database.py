import mysql.connector
import pandas as pd
from config import DB_CONFIG

def get_connection():
    """Create and return a MySQL connection"""
    return mysql.connector.connect(**DB_CONFIG)

def fetch_training_data():
    """
    Fetch AQI snapshots joined with weather data from MySQL.
    This is the data we use to train our ML model.
    """
    query = """
        SELECT
            a.aqi_value,
            a.city,
            a.createdAt,
            w.temperature,
            w.humidity,
            w.wind_speed,
            w.rainfall_1h,
            w.pressure,
            w.visibility,
            p.pm25,
            p.pm10,
            p.no2,
            p.so2,
            p.co,
            p.o3
        FROM aqi_snapshots a
        LEFT JOIN weather_data w ON w.snapshot_id = a.id
        LEFT JOIN pollutant_data p ON p.snapshot_id = a.id
        WHERE
            w.temperature IS NOT NULL
            AND w.humidity IS NOT NULL
            AND w.wind_speed IS NOT NULL
        ORDER BY a.createdAt DESC
        LIMIT 10000
    """
    try:
        conn = get_connection()
        df   = pd.read_sql(query, conn)
        conn.close()
        print(f"✅ Fetched {len(df)} rows from database")
        return df
    except Exception as e:
        print(f"❌ Database error: {e}")
        return pd.DataFrame()

def fetch_recent_data(city=None, limit=100):
    """Fetch recent AQI data for a specific city or all cities"""
    where = f"AND LOWER(a.city) = LOWER('{city}')" if city else ""
    query = f"""
        SELECT
            a.aqi_value,
            a.city,
            a.createdAt,
            w.temperature,
            w.humidity,
            w.wind_speed,
            w.rainfall_1h,
            w.pressure,
            p.pm25,
            p.pm10
        FROM aqi_snapshots a
        LEFT JOIN weather_data w ON w.snapshot_id = a.id
        LEFT JOIN pollutant_data p ON p.snapshot_id = a.id
        WHERE w.temperature IS NOT NULL
        {where}
        ORDER BY a.createdAt DESC
        LIMIT {limit}
    """
    try:
        conn = get_connection()
        df   = pd.read_sql(query, conn)
        conn.close()
        return df
    except Exception as e:
        print(f"❌ Database error: {e}")
        return pd.DataFrame()