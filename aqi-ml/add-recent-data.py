"""
Adds recent data for March 2026 to MySQL
"""
import mysql.connector
import numpy as np
from datetime import datetime, timedelta
from config import DB_CONFIG

INDIAN_CITIES = [
    'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata',
    'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow',
    'Kanpur', 'Nagpur', 'Indore', 'Bhopal', 'Patna',
    'Dehradun', 'Chandigarh', 'Amritsar', 'Surat', 'Vadodara',
]

CITY_BASE_AQI = {
    'Delhi':180,'Kanpur':170,'Patna':165,'Lucknow':155,
    'Kolkata':140,'Mumbai':120,'Hyderabad':110,'Ahmedabad':115,
    'Jaipur':120,'Indore':105,'Bhopal':100,'Nagpur':95,
    'Surat':95,'Vadodara':90,'Pune':85,'Chandigarh':90,
    'Amritsar':110,'Chennai':75,'Bangalore':70,'Dehradun':65,
}

# March multiplier — moderate pollution
MARCH_MULT = 1.3

def get_category(aqi):
    if aqi <= 50:   return 'Good'
    if aqi <= 100:  return 'Moderate'
    if aqi <= 150:  return 'Unhealthy for Sensitive Groups'
    if aqi <= 200:  return 'Unhealthy'
    if aqi <= 300:  return 'Very Unhealthy'
    return 'Hazardous'

def main():
    print("Adding March 2026 data...")
    conn   = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # Generate data for March 1-22, 2026
    start = datetime(2026, 3, 1)
    end   = datetime(2026, 3, 22)
    inserted = 0

    for city in INDIAN_CITIES:
        base = CITY_BASE_AQI.get(city, 100)
        current = start

        while current <= end:
            noise = np.random.uniform(0.85, 1.15)
            aqi   = max(10, min(400, round(base * MARCH_MULT * noise)))

            # Weather for March
            temp     = round(18 + np.random.uniform(-3, 5), 1)
            humidity = round(40 + np.random.uniform(-10, 20), 1)
            wind     = round(max(0.5, 3 + np.random.uniform(-1, 2)), 1)
            rain     = round(np.random.uniform(0, 2), 1) \
                       if np.random.random() < 0.05 else 0.0
            pressure = round(np.random.uniform(1010, 1018), 1)

            pm25 = round(aqi * np.random.uniform(0.55, 0.75), 2)
            pm10 = round(aqi * np.random.uniform(0.85, 1.15), 2)
            no2  = round(aqi * np.random.uniform(0.15, 0.25), 2)
            so2  = round(aqi * np.random.uniform(0.05, 0.12), 2)
            co   = round(aqi * np.random.uniform(0.008, 0.015), 3)
            o3   = round(aqi * np.random.uniform(0.10, 0.20), 2)

            try:
                cursor.execute("""
                    INSERT INTO aqi_snapshots
                      (city, lat, lon, aqi_value, category,
                       source, createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """, (
                    city, None, None, aqi,
                    get_category(aqi), 'synthetic',
                    current, datetime.now()
                ))
                snap_id = cursor.lastrowid

                cursor.execute("""
                    INSERT INTO weather_data
                      (snapshot_id, temperature, humidity, wind_speed,
                       rainfall_1h, pressure, createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                """, (snap_id, temp, humidity, wind,
                      rain, pressure,
                      datetime.now(), datetime.now()))

                cursor.execute("""
                    INSERT INTO pollutant_data
                      (snapshot_id, pm25, pm10, no2, so2, co, o3,
                       createdAt, updatedAt)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """, (snap_id, pm25, pm10, no2, so2, co, o3,
                      datetime.now(), datetime.now()))

                inserted += 1
            except Exception as e:
                print(f"Error: {e}")

            current += timedelta(days=1)

        conn.commit()
        print(f"  ✅ {city}: done")

    cursor.close()
    conn.close()
    print(f"\n✅ Added {inserted} records for March 2026!")

if __name__ == '__main__':
    main()
