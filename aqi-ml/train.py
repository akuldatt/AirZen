"""
Run this file to train the ML model manually.
Usage: python train.py
"""
from model import train_model
from database import fetch_training_data
from preprocessing import clean_data, engineer_features

if __name__ == '__main__':
    print("🌍 AirZen ML — Model Training")
    print("=" * 50)

    # Check data availability
    print("\n📦 Checking database for training data...")
    df = fetch_training_data()

    if df.empty:
        print("\n⚠️  No data found in database!")
        print("   Please search some cities in the AirZen app first.")
        print("   Every search saves data to MySQL automatically.")
        print("   Search at least 20-30 cities then run this again.")
        exit()

    print(f"\n✅ Found {len(df)} records in database")

    # Show data summary
    df_clean = clean_data(df)
    df_feat  = engineer_features(df_clean)

    print(f"\n📊 Data Summary:")
    print(f"   Total records:    {len(df_feat)}")
    print(f"   AQI range:        {df_feat['aqi_value'].min():.0f} - {df_feat['aqi_value'].max():.0f}")
    print(f"   Average AQI:      {df_feat['aqi_value'].mean():.1f}")

    if 'city' in df_feat.columns:
        print(f"   Unique cities:    {df_feat['city'].nunique()}")
        print(f"   Top cities:")
        top = df_feat['city'].value_counts().head(5)
        for city, count in top.items():
            print(f"      {city}: {count} records")

    print(f"\n   Weather features:")
    for col in ['temperature', 'humidity', 'wind_speed', 'rainfall_1h']:
        if col in df_feat.columns:
            print(f"      {col}: mean={df_feat[col].mean():.1f}, "
                  f"std={df_feat[col].std():.1f}")

    # Train
    print(f"\n🤖 Training ML models...")
    model, accuracy = train_model()

    if model:
        print(f"\n✅ Training complete!")
        print(f"   Model saved to: models/aqi_model.pkl")
        print(f"   Accuracy:       {accuracy}%")
        print(f"\n🚀 Now run: python app.py")
        print(f"   Then call POST http://localhost:5001/predict")
    else:
        print(f"\n❌ Training failed — not enough data")
        print(f"   Search more cities in AirZen app and try again")
