import json
import os
import threading
import time
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from confluent_kafka import Consumer, Producer
from fastapi import FastAPI
from neo4j import GraphDatabase
from openai import OpenAI
from pydantic import BaseModel, Field
from qdrant_client import QdrantClient
from qdrant_client.http.models import Distance, VectorParams
from redis import Redis


app = FastAPI(title="FINVERSE OPENCLAW Agents")

AGENTS = [
    "SpendingAgent",
    "FraudAgent",
    "LoanAgent",
    "InvestmentAgent",
    "RiskAgent",
    "TaxAgent",
    "OpsAgent",
]
EVENT_TOPICS = [
    "fraud-events",
    "loan-events",
    "risk-events",
    "investment-events",
    "audit-events",
    "notification-events",
    "agent-events",
    "financial-health-events",
]

SYSTEM_PROMPT = (
    "You are FINVERSE autonomous financial intelligence multi-agent system. "
    "Return strict JSON with keys: summary, rationale, actions, confidence, "
    "risk_delta, health_delta, events. confidence must be 0..1."
)


class Signal(BaseModel):
    agent: str
    event_type: str
    payload: Dict[str, Any]
    user_id: str = "user-001"


class CrewRunRequest(BaseModel):
    scenario: str
    context: Dict[str, Any] = Field(default_factory=dict)
    user_id: str = "user-001"


class ToolDecision(BaseModel):
    name: str
    args: Dict[str, Any] = Field(default_factory=dict)


class MemoryHub:
    def __init__(self) -> None:
        self.redis_client: Optional[Redis] = None
        self.neo4j_driver = None
        self.qdrant_client: Optional[QdrantClient] = None
        self._connect()

    def _connect(self) -> None:
        redis_host = os.getenv("REDIS_HOST", "redis")
        redis_port = int(os.getenv("REDIS_PORT", "6379"))
        neo4j_uri = os.getenv("NEO4J_URI", "bolt://neo4j:7687")
        neo4j_user = os.getenv("NEO4J_USER", "neo4j")
        neo4j_password = os.getenv("NEO4J_PASSWORD", "finverse123")
        qdrant_url = os.getenv("QDRANT_URL", "http://qdrant:6333")

        try:
            self.redis_client = Redis(
                host=redis_host, port=redis_port, decode_responses=True, socket_timeout=1
            )
            self.redis_client.ping()
        except Exception:
            self.redis_client = None

        try:
            self.neo4j_driver = GraphDatabase.driver(
                neo4j_uri, auth=(neo4j_user, neo4j_password)
            )
            with self.neo4j_driver.session() as session:
                session.run("RETURN 1")
        except Exception:
            self.neo4j_driver = None

        try:
            self.qdrant_client = QdrantClient(url=qdrant_url, timeout=1.5)
            self.qdrant_client.get_collections()
        except Exception:
            self.qdrant_client = None

    def load_context(self, user_id: str, event_type: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "short_term_memory": self._redis_memory(user_id),
            "graph_memory": self._neo4j_memory(user_id),
            "vector_memory": self._qdrant_memory(user_id),
            "live_payload": payload,
            "event_type": event_type,
        }

    def _redis_memory(self, user_id: str) -> Dict[str, Any]:
        if not self.redis_client:
            return {"available": False}
        key = f"finverse:memory:short:{user_id}"
        raw = self.redis_client.get(key)
        if not raw:
            return {"available": True, "items": []}
        try:
            return {"available": True, "items": json.loads(raw)}
        except json.JSONDecodeError:
            return {"available": True, "items": [raw]}

    def _neo4j_memory(self, user_id: str) -> Dict[str, Any]:
        if not self.neo4j_driver:
            return {"available": False}
        query = """
        MATCH (u:User {id: $user_id})-[r]->(x)
        RETURN type(r) AS rel, labels(x) AS labels, x.id AS id, x.name AS name
        LIMIT 20
        """
        rows: List[Dict[str, Any]] = []
        with self.neo4j_driver.session() as session:
            for record in session.run(query, user_id=user_id):
                rows.append(
                    {
                        "relationship": record.get("rel"),
                        "labels": record.get("labels"),
                        "id": record.get("id"),
                        "name": record.get("name"),
                    }
                )
        return {"available": True, "items": rows}

    def _qdrant_memory(self, user_id: str) -> Dict[str, Any]:
        if not self.qdrant_client:
            return {"available": False}
        collection = os.getenv("QDRANT_COLLECTION", "finverse-agent-memory")
        try:
            points, _ = self.qdrant_client.scroll(
                collection_name=collection,
                with_payload=True,
                limit=10,
                scroll_filter={
                    "must": [{"key": "user_id", "match": {"value": user_id}}],
                },
            )
            items = [p.payload for p in points if p.payload]
            return {"available": True, "items": items}
        except Exception:
            return {"available": False}

    def persist_short_term(self, user_id: str, decision: Dict[str, Any]) -> None:
        if not self.redis_client:
            return
        key = f"finverse:memory:short:{user_id}"
        existing = self._redis_memory(user_id).get("items", [])
        updated = (existing + [decision])[-50:]
        self.redis_client.set(key, json.dumps(updated), ex=60 * 60 * 24 * 7)

    def persist_behavior_graph(self, user_id: str, agent: str, event_type: str, confidence: float) -> None:
        if not self.neo4j_driver:
            return
        query = """
        MERGE (u:User {id: $user_id})
        MERGE (a:Agent {name: $agent})
        MERGE (e:EventType {name: $event_type})
        MERGE (u)-[r:TRIGGERED]->(e)
        ON CREATE SET r.count = 1, r.last_confidence = $confidence, r.updated_at = datetime()
        ON MATCH SET r.count = r.count + 1, r.last_confidence = $confidence, r.updated_at = datetime()
        MERGE (a)-[:HANDLED]->(e)
        """
        with self.neo4j_driver.session() as session:
            session.run(
                query,
                user_id=user_id,
                agent=agent,
                event_type=event_type,
                confidence=confidence,
            )

    def persist_vector_summary(self, user_id: str, summary: str, metadata: Dict[str, Any]) -> None:
        if not self.qdrant_client:
            return
        collection = os.getenv("QDRANT_COLLECTION", "finverse-agent-memory")
        self._ensure_collection(collection)
        vector = simple_text_embedding(summary)
        point = {
            "id": str(uuid.uuid4()),
            "vector": vector,
            "payload": {
                "user_id": user_id,
                "summary": summary[:1000],
                "metadata": metadata,
                "timestamp": datetime.now(timezone.utc).isoformat(),
            },
        }
        try:
            self.qdrant_client.upsert(collection_name=collection, points=[point])
        except Exception:
            return

    def _ensure_collection(self, collection_name: str) -> None:
        if not self.qdrant_client:
            return
        try:
            self.qdrant_client.get_collection(collection_name)
        except Exception:
            self.qdrant_client.create_collection(
                collection_name=collection_name,
                vectors_config=VectorParams(size=32, distance=Distance.COSINE),
            )


class LLMRuntime:
    def __init__(self) -> None:
        self.client: Optional[OpenAI] = None
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        api_key = os.getenv("OPENAI_API_KEY", "").strip()
        if api_key:
            self.client = OpenAI(api_key=api_key)

    def reason(
        self,
        agent: str,
        event_type: str,
        context: Dict[str, Any],
        tools: List[ToolDecision],
        peers: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        if not self.client:
            return self._fallback_decision(agent, event_type, context, peers)

        prompt = {
            "agent": agent,
            "event_type": event_type,
            "context": context,
            "available_tools": [t.model_dump() for t in tools],
            "peer_inputs": peers,
            "required_output_schema": {
                "summary": "string",
                "rationale": "string",
                "actions": ["string"],
                "confidence": "number_0_to_1",
                "risk_delta": "number",
                "health_delta": "number",
                "events": [{"topic": "string", "type": "string", "payload": {}}],
            },
        }
        completion = self.client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},
            temperature=0.2,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": json.dumps(prompt)},
            ],
        )
        content = completion.choices[0].message.content or "{}"
        decision = json.loads(content)
        decision["confidence"] = clamp_confidence(decision.get("confidence", 0.5))
        decision["agent"] = agent
        return decision

    def _fallback_decision(
        self, agent: str, event_type: str, context: Dict[str, Any], peers: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        risk_signal = float(context.get("live_payload", {}).get("riskScore", 48))
        fraud_alerts = int(context.get("live_payload", {}).get("fraudAlerts", 0))
        confidence = clamp_confidence(0.62 + (0.18 if fraud_alerts > 0 else 0))
        actions = [f"{agent} reviewed {event_type} and synchronized peer directives"]
        if risk_signal > 65:
            actions.append("Escalated to LoanAgent for restructuring options")
        if fraud_alerts > 0:
            actions.append("Triggered card lock and customer verification")
        return {
            "summary": f"{agent} completed autonomous evaluation",
            "rationale": f"Fallback policy logic used. peers={len(peers)} risk={risk_signal}",
            "actions": actions,
            "confidence": confidence,
            "risk_delta": 5 if fraud_alerts > 0 else 1,
            "health_delta": -4 if fraud_alerts > 0 else 1,
            "events": [
                {
                    "topic": event_topic_for_event(event_type),
                    "type": event_type,
                    "payload": {
                        "agent": agent,
                        "confidence": confidence,
                        "actions": actions,
                    },
                }
            ],
            "agent": agent,
        }


class Tooling:
    @staticmethod
    def available_for(agent: str) -> List[ToolDecision]:
        common = [ToolDecision(name="send_notification"), ToolDecision(name="write_audit_log")]
        domain = {
            "FraudAgent": [ToolDecision(name="block_transaction"), ToolDecision(name="run_fraud_rules")],
            "RiskAgent": [ToolDecision(name="update_risk_score"), ToolDecision(name="stress_test_portfolio")],
            "LoanAgent": [ToolDecision(name="simulate_emi_restructure")],
            "InvestmentAgent": [ToolDecision(name="rebalance_portfolio"), ToolDecision(name="market_sentiment_snapshot")],
            "SpendingAgent": [ToolDecision(name="budget_optimizer")],
            "TaxAgent": [ToolDecision(name="tax_projection")],
            "OpsAgent": [ToolDecision(name="create_incident_ticket")],
        }
        return common + domain.get(agent, [])

    @staticmethod
    def execute(action: ToolDecision, payload: Dict[str, Any]) -> Dict[str, Any]:
        name = action.name
        if name == "block_transaction":
            return {"tool": name, "status": "done", "blocked": payload.get("transactionId", "txn-unknown")}
        if name == "simulate_emi_restructure":
            income = float(payload.get("salary", 6000))
            return {"tool": name, "status": "done", "emi_options": [round(income * 0.18, 2), round(income * 0.22, 2)]}
        if name == "update_risk_score":
            return {"tool": name, "status": "done", "risk_delta": 7}
        if name == "rebalance_portfolio":
            return {"tool": name, "status": "done", "allocation": {"equity": 45, "debt": 40, "cash": 15}}
        if name == "budget_optimizer":
            return {"tool": name, "status": "done", "monthly_cut_target": 320}
        if name == "run_fraud_rules":
            return {"tool": name, "status": "done", "matched_rules": ["velocity_spike", "geo_anomaly"]}
        if name == "tax_projection":
            return {"tool": name, "status": "done", "estimated_liability": 1280}
        if name == "market_sentiment_snapshot":
            return {"tool": name, "status": "done", "sentiment": "defensive"}
        if name == "create_incident_ticket":
            return {"tool": name, "status": "done", "ticket": f"INC-{int(time.time())}"}
        if name == "send_notification":
            return {"tool": name, "status": "done", "channel": "in-app"}
        if name == "write_audit_log":
            return {"tool": name, "status": "done", "audit_ref": str(uuid.uuid4())}
        return {"tool": name, "status": "skipped"}


class EventBus:
    def __init__(self) -> None:
        bootstrap = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:29092")
        self.producer = Producer({"bootstrap.servers": bootstrap})
        self.consumer = Consumer(
            {
                "bootstrap.servers": bootstrap,
                "group.id": os.getenv("AGENT_CONSUMER_GROUP", "python-agents-openclaw"),
                "auto.offset.reset": "latest",
            }
        )
        self.consumer.subscribe(EVENT_TOPICS)
        self.thread = threading.Thread(target=self._consume_loop, daemon=True)
        self.thread.start()

    def publish(self, topic: str, event_type: str, payload: Dict[str, Any]) -> None:
        message = {
            "eventType": event_type,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "payload": payload,
        }
        self.producer.produce(topic, json.dumps(message).encode("utf-8"))
        self.producer.poll(0)

    def _consume_loop(self) -> None:
        while True:
            msg = self.consumer.poll(1.0)
            if msg is None or msg.error():
                continue
            try:
                payload = json.loads(msg.value().decode("utf-8"))
            except Exception:
                payload = {"raw": str(msg.value())}
            MEMORY.persist_short_term(
                "system-stream",
                {
                    "topic": msg.topic(),
                    "event": payload.get("eventType", "unknown"),
                    "payload": payload.get("payload", payload),
                    "seen_at": datetime.now(timezone.utc).isoformat(),
                },
            )


class AgentOrchestrator:
    ROUTES = {
        "FraudAgent": ["RiskAgent", "OpsAgent"],
        "RiskAgent": ["LoanAgent", "InvestmentAgent"],
        "SpendingAgent": ["InvestmentAgent"],
        "LoanAgent": ["OpsAgent"],
        "InvestmentAgent": ["RiskAgent"],
        "TaxAgent": ["OpsAgent"],
        "OpsAgent": [],
    }

    def execute_signal(self, signal: Signal) -> Dict[str, Any]:
        context = MEMORY.load_context(signal.user_id, signal.event_type, signal.payload)
        peers = self._peer_deliberation(signal.agent, signal.event_type, context, signal.payload)
        tools = Tooling.available_for(signal.agent)
        tool_results = [Tooling.execute(t, signal.payload) for t in tools[:3]]
        decision = LLM.reason(
            agent=signal.agent,
            event_type=signal.event_type,
            context=context,
            tools=tools,
            peers=peers,
        )
        decision["tool_results"] = tool_results
        decision["routed_agents"] = self.ROUTES.get(signal.agent, [])
        decision["timestamp"] = datetime.now(timezone.utc).isoformat()
        decision["event_type"] = signal.event_type
        decision["user_id"] = signal.user_id

        confidence = float(decision.get("confidence", 0.5))
        MEMORY.persist_short_term(signal.user_id, decision)
        MEMORY.persist_behavior_graph(signal.user_id, signal.agent, signal.event_type, confidence)
        MEMORY.persist_vector_summary(
            signal.user_id,
            decision.get("summary", "No summary"),
            {"agent": signal.agent, "event_type": signal.event_type, "confidence": confidence},
        )
        self._emit_decision_events(decision)
        return decision

    def run_crew(self, request: CrewRunRequest) -> Dict[str, Any]:
        sequence = [
            ("FraudAgent", "fraud_detected"),
            ("RiskAgent", "risk_recalibration"),
            ("LoanAgent", "loan_restructure"),
            ("InvestmentAgent", "portfolio_rebalance"),
            ("SpendingAgent", "budget_optimization"),
            ("OpsAgent", "ops_sync"),
        ]
        steps: List[Dict[str, Any]] = []
        shared_payload = dict(request.context)
        shared_payload["scenario"] = request.scenario
        for agent, event_type in sequence:
            step = self.execute_signal(
                Signal(
                    agent=agent,
                    event_type=event_type,
                    payload=shared_payload,
                    user_id=request.user_id,
                )
            )
            shared_payload["last_confidence"] = step.get("confidence")
            shared_payload["riskScore"] = float(shared_payload.get("riskScore", 50)) + float(step.get("risk_delta", 0))
            shared_payload["healthScore"] = float(shared_payload.get("healthScore", 72)) + float(step.get("health_delta", 0))
            steps.append(step)
        avg_conf = round(sum(float(s.get("confidence", 0.5)) for s in steps) / len(steps), 3)
        return {
            "crew": "OPENCLAW",
            "scenario": request.scenario,
            "user_id": request.user_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "average_confidence": avg_conf,
            "steps": steps,
            "result": "Autonomous mitigation workflow completed",
        }

    def _peer_deliberation(
        self, agent: str, event_type: str, context: Dict[str, Any], payload: Dict[str, Any]
    ) -> List[Dict[str, Any]]:
        peers = self.ROUTES.get(agent, [])[:2]
        outputs: List[Dict[str, Any]] = []
        for peer in peers:
            peer_tools = Tooling.available_for(peer)
            peer_decision = LLM.reason(
                agent=peer,
                event_type=f"peer_{event_type}",
                context=context,
                tools=peer_tools,
                peers=[],
            )
            peer_decision["tool_preview"] = [Tooling.execute(t, payload) for t in peer_tools[:1]]
            outputs.append(
                {
                    "agent": peer,
                    "summary": peer_decision.get("summary"),
                    "confidence": peer_decision.get("confidence"),
                    "actions": peer_decision.get("actions", []),
                }
            )
        return outputs

    def _emit_decision_events(self, decision: Dict[str, Any]) -> None:
        default_topic = event_topic_for_event(decision.get("event_type", "agent_event"))
        for evt in decision.get("events", []):
            topic = evt.get("topic", default_topic)
            EVENT_BUS.publish(topic, evt.get("type", "agent_decision"), evt.get("payload", decision))
        EVENT_BUS.publish("agent-events", "agent_decision", decision)
        EVENT_BUS.publish(
            "audit-events",
            "decision_audit",
            {
                "agent": decision.get("agent"),
                "event_type": decision.get("event_type"),
                "confidence": decision.get("confidence"),
                "summary": decision.get("summary"),
                "timestamp": decision.get("timestamp"),
            },
        )


def simple_text_embedding(text: str) -> List[float]:
    data = [0.0] * 32
    for idx, ch in enumerate(text.encode("utf-8")):
        data[idx % 32] += (ch % 31) / 31.0
    norm = sum(v * v for v in data) ** 0.5 or 1.0
    return [round(v / norm, 6) for v in data]


def clamp_confidence(value: Any) -> float:
    try:
        parsed = float(value)
    except Exception:
        parsed = 0.5
    return round(max(0.0, min(1.0, parsed)), 3)


def event_topic_for_event(event_type: str) -> str:
    mapped = {
        "fraud_detected": "fraud-events",
        "risk_recalibration": "risk-events",
        "loan_restructure": "loan-events",
        "portfolio_rebalance": "investment-events",
        "budget_optimization": "financial-health-events",
    }
    return mapped.get(event_type, "agent-events")


MEMORY = MemoryHub()
LLM = LLMRuntime()
EVENT_BUS = EventBus()
ORCHESTRATOR = AgentOrchestrator()


@app.get("/healthz")
def health() -> Dict[str, Any]:
    return {
        "status": "UP",
        "layer": "OPENCLAW",
        "agents": AGENTS,
        "memory": {
            "redis": MEMORY.redis_client is not None,
            "neo4j": MEMORY.neo4j_driver is not None,
            "qdrant": MEMORY.qdrant_client is not None,
        },
        "llm": {"enabled": LLM.client is not None, "model": LLM.model},
    }


@app.post("/agents/execute")
def execute(signal: Signal) -> Dict[str, Any]:
    return ORCHESTRATOR.execute_signal(signal)


@app.post("/crew/run")
def crew_run(req: CrewRunRequest) -> Dict[str, Any]:
    return ORCHESTRATOR.run_crew(req)
