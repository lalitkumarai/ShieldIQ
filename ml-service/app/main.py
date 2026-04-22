from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
import os
import joblib

app = FastAPI(
    title="ShieldIQ ML Service",
    description="AI-powered fraud detection prediction service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load models if available, otherwise use rule-based
MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models_trained")
rf_model = None
iso_model = None
scaler = None

try:
    if os.path.exists(os.path.join(MODEL_DIR, "random_forest.joblib")):
        rf_model = joblib.load(os.path.join(MODEL_DIR, "random_forest.joblib"))
        scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.joblib"))
        print("✅ ML models loaded successfully")
    else:
        print("⚠️ No trained models found, using rule-based prediction")
except Exception as e:
    print(f"⚠️ Model loading error: {e}, using rule-based prediction")


class TransactionInput(BaseModel):
    amount: float
    hour: int = 12
    day_of_week: int = 3
    is_foreign: bool = False
    is_new_device: bool = False
    merchant_category: str = "retail"
    channel: str = "online"
    transaction_type: str = "purchase"
    user_avg_amount: float = 500.0
    user_tx_count: int = 50
    velocity_1h: int = 1
    velocity_24h: int = 3
    distance_from_home: float = 0.0


class PredictionOutput(BaseModel):
    fraud_probability: float
    label: str
    risk_score: int
    reasons: List[str]
    model_used: str


class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    version: str


@app.get("/", response_model=HealthResponse)
def health_check():
    return HealthResponse(
        status="healthy",
        models_loaded=rf_model is not None,
        version="1.0.0",
    )


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="healthy",
        models_loaded=rf_model is not None,
        version="1.0.0",
    )


def rule_based_predict(tx: TransactionInput) -> PredictionOutput:
    """Fallback rule-based fraud detection when ML models aren't available."""
    score = 0.0
    reasons = []

    # Amount-based rules
    if tx.amount > 10000:
        score += 0.25
        reasons.append("Extremely high transaction amount (>${:,.0f})".format(tx.amount))
    elif tx.amount > 5000:
        score += 0.15
        reasons.append("High transaction amount (>${:,.0f})".format(tx.amount))
    elif tx.amount > 2000:
        score += 0.08
        reasons.append("Above-average transaction amount")

    # Amount vs user average
    if tx.user_avg_amount > 0:
        ratio = tx.amount / tx.user_avg_amount
        if ratio > 5:
            score += 0.20
            reasons.append(f"Amount is {ratio:.1f}x user's average spending")
        elif ratio > 3:
            score += 0.10
            reasons.append(f"Amount is {ratio:.1f}x above user's average")

    # Time-based rules
    if tx.hour < 5 or tx.hour > 23:
        score += 0.12
        reasons.append(f"Transaction at unusual hour ({tx.hour}:00)")

    # Location rules
    if tx.is_foreign:
        score += 0.15
        reasons.append("Foreign transaction detected")

    if tx.distance_from_home > 1000:
        score += 0.12
        reasons.append(f"Transaction {tx.distance_from_home:.0f}km from home location")

    # Device rules
    if tx.is_new_device:
        score += 0.12
        reasons.append("New/unrecognized device used")

    # Velocity rules
    if tx.velocity_1h > 5:
        score += 0.20
        reasons.append(f"High velocity: {tx.velocity_1h} transactions in last hour")
    elif tx.velocity_1h > 3:
        score += 0.10
        reasons.append(f"Elevated velocity: {tx.velocity_1h} transactions in last hour")

    if tx.velocity_24h > 20:
        score += 0.15
        reasons.append(f"Very high daily volume: {tx.velocity_24h} transactions")

    # Channel rules
    if tx.channel == "wire" and tx.amount > 3000:
        score += 0.10
        reasons.append("Large wire transfer detected")

    # Category rules
    if tx.merchant_category == "crypto":
        score += 0.10
        reasons.append("Cryptocurrency transaction")

    # Cap score
    score = min(score, 1.0)
    risk_score = int(score * 100)

    if score > 0.70:
        label = "fraud"
    elif score > 0.40:
        label = "suspicious"
    else:
        label = "legit"

    if not reasons:
        reasons = ["No significant risk factors detected"]

    return PredictionOutput(
        fraud_probability=round(score, 4),
        label=label,
        risk_score=risk_score,
        reasons=reasons,
        model_used="rule_based",
    )


def ml_predict(tx: TransactionInput) -> PredictionOutput:
    """ML model-based prediction."""
    features = np.array([[
        tx.amount,
        tx.hour,
        tx.day_of_week,
        int(tx.is_foreign),
        int(tx.is_new_device),
        tx.user_avg_amount,
        tx.user_tx_count,
        tx.velocity_1h,
        tx.velocity_24h,
        tx.distance_from_home,
        tx.amount / max(tx.user_avg_amount, 1),  # amount_ratio
    ]])

    features_scaled = scaler.transform(features)
    proba = rf_model.predict_proba(features_scaled)[0]
    fraud_prob = float(proba[1]) if len(proba) > 1 else float(proba[0])

    # Generate reasons using feature importance
    reasons = []
    if tx.amount > 5000:
        reasons.append(f"High transaction amount: ${tx.amount:,.2f}")
    if tx.is_foreign:
        reasons.append("Foreign transaction")
    if tx.is_new_device:
        reasons.append("New device detected")
    if tx.hour < 5 or tx.hour > 23:
        reasons.append(f"Unusual transaction time: {tx.hour}:00")
    if tx.velocity_1h > 3:
        reasons.append(f"High velocity: {tx.velocity_1h} transactions/hour")
    if tx.amount / max(tx.user_avg_amount, 1) > 3:
        reasons.append("Amount significantly above user average")
    if not reasons:
        reasons = ["No significant risk factors"]

    risk_score = int(fraud_prob * 100)
    label = "fraud" if fraud_prob > 0.70 else "suspicious" if fraud_prob > 0.40 else "legit"

    return PredictionOutput(
        fraud_probability=round(fraud_prob, 4),
        label=label,
        risk_score=risk_score,
        reasons=reasons,
        model_used="random_forest",
    )


@app.post("/predict", response_model=PredictionOutput)
def predict(transaction: TransactionInput):
    """Predict fraud probability for a transaction."""
    if rf_model is not None and scaler is not None:
        return ml_predict(transaction)
    return rule_based_predict(transaction)


@app.post("/predict/batch")
def predict_batch(transactions: List[TransactionInput]):
    """Batch prediction for multiple transactions."""
    results = []
    for tx in transactions:
        if rf_model is not None and scaler is not None:
            results.append(ml_predict(tx))
        else:
            results.append(rule_based_predict(tx))
    return results


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
