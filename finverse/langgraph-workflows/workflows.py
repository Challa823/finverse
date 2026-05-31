from typing import TypedDict, List
from langgraph.graph import StateGraph, END

class State(TypedDict):
    input: dict
    decisions: List[str]

def fraud_detect(state: State):
    state["decisions"].append("FraudAgent blocked suspicious transaction")
    return state

def risk_escalate(state: State):
    state["decisions"].append("RiskAgent increased risk score")
    return state

def loan_adjust(state: State):
    state["decisions"].append("LoanAgent proposed EMI restructuring")
    return state

def spending_replan(state: State):
    state["decisions"].append("SpendingAgent recalculated household budget")
    return state

def invest_rebalance(state: State):
    state["decisions"].append("InvestmentAgent rebalanced portfolio")
    return state

def build_flow(nodes):
    graph = StateGraph(State)
    for name, fn in nodes:
        graph.add_node(name, fn)
    graph.set_entry_point(nodes[0][0])
    for idx in range(len(nodes) - 1):
        graph.add_edge(nodes[idx][0], nodes[idx + 1][0])
    graph.add_edge(nodes[-1][0], END)
    return graph.compile()

FRAUD_RESPONSE_WORKFLOW = build_flow([
    ("fraud_detect", fraud_detect),
    ("risk_escalate", risk_escalate),
    ("loan_adjust", loan_adjust),
])

FINANCIAL_HEALTH_WORKFLOW = build_flow([
    ("spending_replan", spending_replan),
    ("invest_rebalance", invest_rebalance),
])

LOAN_RESTRUCTURING_WORKFLOW = build_flow([
    ("risk_escalate", risk_escalate),
    ("loan_adjust", loan_adjust),
])

SPENDING_OPTIMIZATION_WORKFLOW = build_flow([
    ("spending_replan", spending_replan),
    ("invest_rebalance", invest_rebalance),
])

AUTONOMOUS_RISK_MITIGATION_WORKFLOW = build_flow([
    ("fraud_detect", fraud_detect),
    ("risk_escalate", risk_escalate),
    ("invest_rebalance", invest_rebalance),
])
