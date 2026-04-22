"""
ShieldIQ ML Model Training Script
Trains Logistic Regression, Random Forest, and Isolation Forest models
on synthetic fraud detection data.
"""
import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.metrics import classification_report, accuracy_score
import joblib

# Create output directory
MODEL_DIR = os.path.join(os.path.dirname(__file__), "models_trained")
os.makedirs(MODEL_DIR, exist_ok=True)

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
os.makedirs(DATA_DIR, exist_ok=True)


def generate_synthetic_data(n_samples=10000):
    """Generate synthetic transaction data for training."""
    np.random.seed(42)

    # Normal transactions (~90%)
    n_normal = int(n_samples * 0.9)
    n_fraud = n_samples - n_normal

    # Normal features
    normal_amounts = np.random.lognormal(mean=4, sigma=1.2, size=n_normal).clip(1, 5000)
    normal_hours = np.random.choice(range(7, 23), size=n_normal)
    normal_days = np.random.choice(range(7), size=n_normal)
    normal_foreign = np.random.choice([0, 1], size=n_normal, p=[0.9, 0.1])
    normal_new_device = np.random.choice([0, 1], size=n_normal, p=[0.85, 0.15])
    normal_avg_amount = normal_amounts * np.random.uniform(0.5, 1.5, n_normal)
    normal_tx_count = np.random.randint(10, 200, n_normal)
    normal_vel_1h = np.random.choice([1, 1, 1, 2, 2, 3], size=n_normal)
    normal_vel_24h = np.random.randint(1, 10, n_normal)
    normal_distance = np.random.exponential(50, n_normal).clip(0, 500)
    normal_amount_ratio = normal_amounts / np.maximum(normal_avg_amount, 1)

    # Fraud features
    fraud_amounts = np.random.lognormal(mean=7, sigma=1.5, size=n_fraud).clip(500, 50000)
    fraud_hours = np.random.choice([0, 1, 2, 3, 4, 23, 22, 21, 5, 6, 12, 15], size=n_fraud)
    fraud_days = np.random.choice(range(7), size=n_fraud)
    fraud_foreign = np.random.choice([0, 1], size=n_fraud, p=[0.4, 0.6])
    fraud_new_device = np.random.choice([0, 1], size=n_fraud, p=[0.3, 0.7])
    fraud_avg_amount = fraud_amounts * np.random.uniform(0.1, 0.4, n_fraud)
    fraud_tx_count = np.random.randint(1, 30, n_fraud)
    fraud_vel_1h = np.random.choice([3, 4, 5, 6, 7, 8, 2, 1], size=n_fraud)
    fraud_vel_24h = np.random.randint(5, 30, n_fraud)
    fraud_distance = np.random.exponential(500, n_fraud).clip(0, 5000)
    fraud_amount_ratio = fraud_amounts / np.maximum(fraud_avg_amount, 1)

    # Combine
    features = np.vstack([
        np.column_stack([normal_amounts, normal_hours, normal_days, normal_foreign,
                        normal_new_device, normal_avg_amount, normal_tx_count,
                        normal_vel_1h, normal_vel_24h, normal_distance, normal_amount_ratio]),
        np.column_stack([fraud_amounts, fraud_hours, fraud_days, fraud_foreign,
                        fraud_new_device, fraud_avg_amount, fraud_tx_count,
                        fraud_vel_1h, fraud_vel_24h, fraud_distance, fraud_amount_ratio]),
    ])

    labels = np.concatenate([np.zeros(n_normal), np.ones(n_fraud)])

    feature_names = [
        'amount', 'hour', 'day_of_week', 'is_foreign', 'is_new_device',
        'user_avg_amount', 'user_tx_count', 'velocity_1h', 'velocity_24h',
        'distance_from_home', 'amount_ratio',
    ]

    df = pd.DataFrame(features, columns=feature_names)
    df['is_fraud'] = labels.astype(int)

    # Shuffle
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)

    # Save dataset
    csv_path = os.path.join(DATA_DIR, "sample_transactions.csv")
    df.to_csv(csv_path, index=False)
    print(f"📊 Saved {len(df)} samples to {csv_path}")

    return df


def train_models(df):
    """Train and save ML models."""
    feature_cols = [c for c in df.columns if c != 'is_fraud']
    X = df[feature_cols].values
    y = df['is_fraud'].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    # Scale features
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    print("\n" + "=" * 60)
    print("🧠 Training Models")
    print("=" * 60)

    # 1. Logistic Regression
    print("\n📈 Logistic Regression:")
    lr = LogisticRegression(max_iter=1000, class_weight='balanced', random_state=42)
    lr.fit(X_train_scaled, y_train)
    lr_pred = lr.predict(X_test_scaled)
    print(f"   Accuracy: {accuracy_score(y_test, lr_pred):.4f}")
    print(classification_report(y_test, lr_pred, target_names=['Legit', 'Fraud'], digits=4))

    # 2. Random Forest
    print("🌲 Random Forest:")
    rf = RandomForestClassifier(
        n_estimators=100, max_depth=15, class_weight='balanced',
        random_state=42, n_jobs=-1,
    )
    rf.fit(X_train_scaled, y_train)
    rf_pred = rf.predict(X_test_scaled)
    print(f"   Accuracy: {accuracy_score(y_test, rf_pred):.4f}")
    print(classification_report(y_test, rf_pred, target_names=['Legit', 'Fraud'], digits=4))

    # Feature importance
    print("📊 Feature Importance (Random Forest):")
    importances = rf.feature_importances_
    for name, imp in sorted(zip(feature_cols, importances), key=lambda x: -x[1]):
        bar = "█" * int(imp * 50)
        print(f"   {name:20s} {imp:.4f} {bar}")

    # 3. Isolation Forest (anomaly detection)
    print("\n🔍 Isolation Forest (Anomaly Detection):")
    iso = IsolationForest(
        n_estimators=100, contamination=0.1, random_state=42, n_jobs=-1,
    )
    iso.fit(X_train_scaled)
    iso_pred = iso.predict(X_test_scaled)
    iso_pred_binary = np.where(iso_pred == -1, 1, 0)  # -1 = anomaly = fraud
    print(f"   Accuracy: {accuracy_score(y_test, iso_pred_binary):.4f}")
    print(classification_report(y_test, iso_pred_binary, target_names=['Legit', 'Fraud'], digits=4))

    # Save models
    print("\n💾 Saving models...")
    joblib.dump(lr, os.path.join(MODEL_DIR, "logistic_regression.joblib"))
    joblib.dump(rf, os.path.join(MODEL_DIR, "random_forest.joblib"))
    joblib.dump(iso, os.path.join(MODEL_DIR, "isolation_forest.joblib"))
    joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.joblib"))

    print(f"   ✅ Models saved to {MODEL_DIR}")
    print("\n🎉 Training complete!")


if __name__ == "__main__":
    print("🚀 ShieldIQ ML Training Pipeline")
    print("=" * 60)

    df = generate_synthetic_data(10000)
    print(f"\n📊 Dataset: {len(df)} samples")
    print(f"   Normal: {len(df[df.is_fraud == 0])} ({len(df[df.is_fraud == 0]) / len(df) * 100:.1f}%)")
    print(f"   Fraud:  {len(df[df.is_fraud == 1])} ({len(df[df.is_fraud == 1]) / len(df) * 100:.1f}%)")

    train_models(df)
