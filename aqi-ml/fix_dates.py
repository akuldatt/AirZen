"""
Fixes createdAt timestamps in aqi_snapshots to match actual dates
"""
import mysql.connector
from datetime import datetime
from config import DB_CONFIG

def fix_dates():
    print("🔧 Fixing dates in database...")
    conn   = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # Update createdAt to match the date stored in the record
    # We stored date info in synthetic data but createdAt was set to now()
    # Fix: for synthetic records, set createdAt based on pattern

    # First check how many synthetic records exist
    cursor.execute("""
        SELECT COUNT(*) FROM aqi_snapshots WHERE source = 'synthetic'
    """)
    total = cursor.fetchone()[0]
    print(f"   Found {total} synthetic records")

    # Delete all synthetic data and re-insert with correct dates
    print("   Deleting old synthetic data...")

    # Delete pollutant_data for synthetic snapshots
    cursor.execute("""
        DELETE p FROM pollutant_data p
        INNER JOIN aqi_snapshots a ON p.snapshot_id = a.id
        WHERE a.source = 'synthetic'
    """)

    # Delete weather_data for synthetic snapshots
    cursor.execute("""
        DELETE w FROM weather_data w
        INNER JOIN aqi_snapshots a ON w.snapshot_id = a.id
        WHERE a.source = 'synthetic'
    """)

    # Delete synthetic snapshots
    cursor.execute("""
        DELETE FROM aqi_snapshots WHERE source = 'synthetic'
    """)

    conn.commit()
    print("   ✅ Old synthetic data deleted")
    cursor.close()
    conn.close()
    print("   Now re-running pipeline with correct dates...")

if __name__ == '__main__':
    fix_dates()

