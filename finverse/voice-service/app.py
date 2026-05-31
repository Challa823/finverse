from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, Dict, Any

app = FastAPI(title="FINVERSE Voice Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VoiceQuery(BaseModel):
    text: str
    context: Optional[Dict[str, Any]] = {}

@app.get('/healthz')
def health():
    return {"status":"UP"}

@app.post('/voice/explain')
def explain(q: VoiceQuery):
    question = q.text.lower()
    ctx = q.context or {}
    risk = ctx.get("riskScore", "unknown")
    health = ctx.get("healthScore", "unknown")
    fraud = ctx.get("fraudAlerts", "unknown")
    total_decisions = ctx.get("totalDecisions", "unknown")
    twin_health = ctx.get("financialHealthScore", health)
    savings_ratio = ctx.get("savingsRatio", "unknown")
    investment_readiness = ctx.get("investmentReadiness", "unknown")
    high_risk_count = ctx.get("highRiskTransactionCount", "unknown")
    spending = ctx.get("spendingInsights", {})

    def amount_for(category: str):
        return spending.get(category, spending.get(category.upper(), 0))

    if "why" in question and "health" in question and "drop" in question:
        explanation = f"Your financial health dropped mainly due to risk score {risk}, high-risk transactions {high_risk_count}, and fraud alerts {fraud}. Savings ratio is {savings_ratio} percent, so autonomous agents are preserving liquidity and reducing discretionary spend."
    elif "food" in question and "spend" in question:
        explanation = f"This month, you spent approximately INR {amount_for('FOOD')} on food. SpendingAgent suggests keeping this below your weekly food budget target."
    elif ("unusual" in question or "abnormal" in question) and "spend" in question:
        explanation = f"We detected {high_risk_count} unusual high-risk transactions this cycle. FraudAgent flagged suspicious merchants and RiskAgent increased protection thresholds."
    elif "health" in question:
        explanation = f"Current financial health score is {twin_health}. Risk score is {risk}, fraud alerts are {fraud}, and savings ratio is {savings_ratio} percent."
    elif "fraud" in question:
        explanation = f"Fraud engine reports {fraud} active alerts and {high_risk_count} high-risk transactions. Suspect payments are blocked and escalated to RiskAgent and OpsAgent."
    elif "risk" in question:
        explanation = f"Risk score is {risk}. Autonomous mitigation policies are active, including budget and debt safety actions."
    elif "investment" in question:
        explanation = f"Investment readiness is {investment_readiness}. InvestmentAgent recommends staggered SIP deployment while maintaining your emergency buffer."
    elif "spending" in question:
        explanation = f"Current month spending highlights: food INR {amount_for('FOOD')}, grocery INR {amount_for('GROCERY')}, travel INR {amount_for('TRAVEL')}, shopping INR {amount_for('SHOPPING')}."
    elif "decision" in question or "action" in question:
        explanation = f"There are {total_decisions} recorded autonomous decisions. Recent actions include fraud checks, risk updates, and spending optimization."
    else:
        explanation = f"Live context says health score {twin_health}, risk {risk}, fraud alerts {fraud}, savings ratio {savings_ratio}, and investment readiness {investment_readiness}. Ask about unusual spending, food spend, fraud, risk, or investments."

    return {"heard": q.text, "explanation": explanation}
