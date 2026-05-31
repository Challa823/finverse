import json
import os
import random
import threading
import time
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

from confluent_kafka import Producer
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel


app = FastAPI(title="FINVERSE Mock RBI AA Provider")
rng = random.Random(42)


class ConsentRequest(BaseModel):
    userId: str
    purpose: str = "FINANCIAL_ANALYSIS"
    durationDays: int = 30


class DataFetchRequest(BaseModel):
    consentToken: str
    userId: str


@dataclass
class UserProfile:
    user_id: str
    segment: str
    monthly_income: int
    fixed_cost: int
    emi: int
    typical_investment: int
    city: str


PROFILES = [
    UserProfile("user-salaried-001", "Salaried Employee", 125000, 52000, 18000, 15000, "Hyderabad"),
    UserProfile("user-business-001", "Business User", 300000, 120000, 40000, 60000, "Bengaluru"),
    UserProfile("user-hni-001", "High Net Worth Individual", 900000, 250000, 0, 250000, "Mumbai"),
    UserProfile("user-student-001", "Student", 25000, 18000, 0, 1000, "Pune"),
    UserProfile("user-freelancer-001", "Freelancer", 95000, 45000, 10000, 8000, "Delhi"),
]

MERCHANTS = {
    "FOOD": ["Swiggy", "Zomato", "McDonalds"],
    "GROCERY": ["DMart", "Blinkit", "BigBasket"],
    "FUEL": ["IndianOil", "HPCL", "Shell"],
    "SUBSCRIPTION": ["Netflix", "Spotify", "Prime Video"],
    "BILL": ["TSSPDCL", "Airtel", "Jio"],
    "SHOPPING": ["Amazon", "Flipkart", "Myntra"],
    "TRAVEL": ["MakeMyTrip", "Uber", "IRCTC"],
    "INVESTMENT": ["Groww", "Zerodha", "Kuvera"],
}
CHANNELS = ["UPI", "CARD", "NETBANKING", "AUTO_DEBIT"]
TOPICS = [
    "financial-data-events",
    "fraud-events",
    "salary-events",
    "balance-events",
    "investment-events",
    "consent-events",
    "notification-events",
]

accounts_by_user: Dict[str, List[Dict[str, Any]]] = {}
tx_by_user: Dict[str, List[Dict[str, Any]]] = {}
balances_by_account: Dict[str, Dict[str, Any]] = {}
consents: Dict[str, Dict[str, Any]] = {}

producer = Producer({"bootstrap.servers": os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:29092")})


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _create_accounts(profile: UserProfile) -> List[Dict[str, Any]]:
    suffix = profile.user_id.split("-")[-1]
    return [
        {"accountId": f"SAV-{suffix}", "type": "Savings Account", "bank": "FinBank", "maskedNumber": "XXXX3210"},
        {"accountId": f"SAL-{suffix}", "type": "Salary Account", "bank": "FinBank", "maskedNumber": "XXXX6542"},
        {"accountId": f"CC-{suffix}", "type": "Credit Card Account", "bank": "FinBank", "maskedNumber": "XXXX1102"},
        {"accountId": f"LOAN-{suffix}", "type": "Loan Account", "bank": "FinBank", "maskedNumber": "XXXX7771"},
        {"accountId": f"INV-{suffix}", "type": "Investment Account", "bank": "FinInvest", "maskedNumber": "XXXX9988"},
    ]


def _make_tx(profile: UserProfile, account_id: str, when: datetime, tx_type: str, category: str, merchant: str, amount: float, risk: int, meta: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "transactionId": f"TXN-{uuid.uuid4().hex[:12].upper()}",
        "userId": profile.user_id,
        "accountId": account_id,
        "timestamp": when.isoformat(),
        "type": tx_type,
        "category": category,
        "merchant": merchant,
        "amount": round(amount, 2),
        "currency": "INR",
        "location": profile.city,
        "riskScore": risk,
        "channel": rng.choice(CHANNELS),
        "metadata": meta,
    }


def _generate_user_history(profile: UserProfile) -> None:
    accounts = _create_accounts(profile)
    accounts_by_user[profile.user_id] = accounts
    tx: List[Dict[str, Any]] = []
    bal = float(profile.monthly_income * 1.3)

    for day in range(180):
        d = _now() - timedelta(days=179 - day)

        if d.day in (1, 2):
            sal = _make_tx(profile, accounts[1]["accountId"], d.replace(hour=9, minute=15), "CREDIT", "SALARY", "Employer Payroll", profile.monthly_income, 8, {"salaryCredit": True})
            tx.append(sal)
            bal += profile.monthly_income
            if rng.random() < 0.2:
                bonus = _make_tx(profile, accounts[1]["accountId"], d.replace(hour=11), "CREDIT", "BONUS", "Employer Payroll", profile.monthly_income * 0.2, 10, {"bonus": True})
                tx.append(bonus)
                bal += bonus["amount"]

        for _ in range(rng.randint(1, 4)):
            category = rng.choice(["FOOD", "GROCERY", "FUEL", "SHOPPING", "TRAVEL", "BILL"])
            merchant = rng.choice(MERCHANTS[category])
            amount = {
                "FOOD": rng.uniform(120, 900),
                "GROCERY": rng.uniform(300, 1800),
                "FUEL": rng.uniform(300, 2200),
                "SHOPPING": rng.uniform(700, 12000),
                "TRAVEL": rng.uniform(250, 15000),
                "BILL": rng.uniform(199, 3000),
            }[category]
            risk = 12
            if category == "SHOPPING" and amount > 9000:
                risk = 28
            tx.append(_make_tx(profile, accounts[0]["accountId"], d.replace(hour=rng.randint(8, 22), minute=rng.randint(0, 59)), "DEBIT", category, merchant, amount, risk, {"recurring": False}))
            bal -= amount

        if d.day == 5:
            rent = max(profile.fixed_cost * 0.45, 6000)
            tx.append(_make_tx(profile, accounts[0]["accountId"], d.replace(hour=10), "DEBIT", "RENT", "Landlord Transfer", rent, 10, {"recurring": True}))
            bal -= rent
        if d.day == 7 and profile.emi > 0:
            tx.append(_make_tx(profile, accounts[3]["accountId"], d.replace(hour=7), "DEBIT", "EMI", "Loan Auto Debit", profile.emi, 14, {"recurring": True}))
            bal -= profile.emi
        if d.day in (12, 27):
            subs = _make_tx(profile, accounts[0]["accountId"], d.replace(hour=6), "DEBIT", "SUBSCRIPTION", rng.choice(MERCHANTS["SUBSCRIPTION"]), rng.uniform(149, 999), 9, {"recurring": True})
            tx.append(subs)
            bal -= subs["amount"]
        if d.day == 15 and profile.typical_investment > 0:
            sip = _make_tx(profile, accounts[4]["accountId"], d.replace(hour=13), "DEBIT", "INVESTMENT", rng.choice(MERCHANTS["INVESTMENT"]), profile.typical_investment, 11, {"instrument": "SIP"})
            tx.append(sip)
            bal -= sip["amount"]
        if rng.random() < 0.015:
            fraud = _make_tx(profile, accounts[2]["accountId"], d.replace(hour=rng.choice([0, 1, 2]), minute=rng.randint(0, 59)), "DEBIT", "FRAUD", rng.choice(["CryptoExchangeX", "OffshoreGateway", "Unknown POS"]), rng.uniform(20000, 120000), 92, {"fraudSignal": rng.choice(["foreign_ip", "velocity_spike", "midnight_pattern"])})
            tx.append(fraud)
            bal -= fraud["amount"]
        if rng.random() < 0.03:
            refund = _make_tx(profile, accounts[0]["accountId"], d.replace(hour=14), "CREDIT", "REFUND", "Merchant Refund", rng.uniform(100, 3500), 6, {})
            tx.append(refund)
            bal += refund["amount"]

    tx.sort(key=lambda x: x["timestamp"])
    tx_by_user[profile.user_id] = tx
    for a in accounts:
        balances_by_account[a["accountId"]] = {
            "accountId": a["accountId"],
            "userId": profile.user_id,
            "timestamp": _now().isoformat(),
            "availableBalance": round(max(1000, bal + rng.uniform(-10000, 10000)), 2),
            "currentBalance": round(max(500, bal + rng.uniform(-12000, 12000)), 2),
            "currency": "INR",
        }


def _seed() -> None:
    for p in PROFILES:
        _generate_user_history(p)


def _publish(topic: str, event_type: str, payload: Dict[str, Any]) -> None:
    msg = {
        "eventType": event_type,
        "timestamp": _now().isoformat(),
        "payload": payload,
    }
    producer.produce(topic, json.dumps(msg).encode("utf-8"))
    producer.poll(0)


def _background_stream() -> None:
    while True:
        profile = rng.choice(PROFILES)
        sample = rng.choice(tx_by_user[profile.user_id][-90:])
        _publish("financial-data-events", "TRANSACTION_RECEIVED", sample)
        if sample["category"] == "FRAUD" or sample["riskScore"] > 85:
            _publish("fraud-events", "FRAUD_SIGNAL", sample)
        if sample["category"] == "SALARY":
            _publish("salary-events", "SALARY_CREDIT", sample)
        if sample["category"] == "INVESTMENT":
            _publish("investment-events", "INVESTMENT_ACTIVITY", sample)
        _publish("balance-events", "BALANCE_SNAPSHOT", balances_by_account[sample["accountId"]])
        producer.flush(1.0)
        time.sleep(4)


@app.on_event("startup")
def startup() -> None:
    _seed()
    threading.Thread(target=_background_stream, daemon=True).start()


@app.get("/healthz")
def health() -> Dict[str, Any]:
    return {"status": "UP", "service": "mock-aa-provider", "users": len(PROFILES)}


@app.get("/aa/users")
def users() -> List[Dict[str, Any]]:
    return [p.__dict__ for p in PROFILES]


@app.post("/aa/consents/request")
def request_consent(req: ConsentRequest) -> Dict[str, Any]:
    if req.userId not in accounts_by_user:
        raise HTTPException(status_code=404, detail="Unknown user")
    token = f"CONSENT-{uuid.uuid4().hex[:10].upper()}"
    expiry = _now() + timedelta(days=req.durationDays)
    consent = {
        "consentToken": token,
        "userId": req.userId,
        "purpose": req.purpose,
        "status": "REQUESTED",
        "requestedAt": _now().isoformat(),
        "expiresAt": expiry.isoformat(),
    }
    consents[token] = consent
    _publish("consent-events", "CONSENT_REQUESTED", consent)
    return consent


@app.post("/aa/consents/{consent_token}/approve")
def approve_consent(consent_token: str) -> Dict[str, Any]:
    consent = consents.get(consent_token)
    if not consent:
        raise HTTPException(status_code=404, detail="Unknown consent token")
    consent["status"] = "APPROVED"
    consent["approvedAt"] = _now().isoformat()
    _publish("consent-events", "CONSENT_APPROVED", consent)
    return consent


@app.get("/aa/consents/{consent_token}")
def get_consent(consent_token: str) -> Dict[str, Any]:
    consent = consents.get(consent_token)
    if not consent:
        raise HTTPException(status_code=404, detail="Unknown consent token")
    if datetime.fromisoformat(consent["expiresAt"]) < _now():
        consent["status"] = "EXPIRED"
    return consent


@app.post("/aa/data/fetch")
def fetch_data(req: DataFetchRequest) -> Dict[str, Any]:
    consent = consents.get(req.consentToken)
    if not consent or consent["status"] != "APPROVED":
        raise HTTPException(status_code=403, detail="Consent not approved")
    if consent["userId"] != req.userId:
        raise HTTPException(status_code=403, detail="Consent mismatch")
    if datetime.fromisoformat(consent["expiresAt"]) < _now():
        consent["status"] = "EXPIRED"
        raise HTTPException(status_code=403, detail="Consent expired")

    session_id = f"SESSION-{uuid.uuid4().hex[:10].upper()}"
    accounts = accounts_by_user[req.userId]
    transactions = tx_by_user[req.userId][-500:]
    balances = [balances_by_account[a["accountId"]] for a in accounts]
    payload = {
        "sessionId": session_id,
        "userId": req.userId,
        "accounts": accounts,
        "balances": balances,
        "transactions": transactions,
    }
    _publish("financial-data-events", "AA_DATA_FETCHED", {"sessionId": session_id, "userId": req.userId, "transactionCount": len(transactions)})
    return payload


@app.post("/aa/webhook/simulate")
def simulate_webhook() -> Dict[str, Any]:
    profile = rng.choice(PROFILES)
    tx = rng.choice(tx_by_user[profile.user_id][-50:])
    _publish("financial-data-events", "WEBHOOK_PUSH_TRANSACTION", tx)
    return {"status": "sent", "transactionId": tx["transactionId"]}
