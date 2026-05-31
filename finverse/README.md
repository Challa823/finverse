# FINVERSE - Autonomous Financial Digital Twin Ecosystem

## Run Local
```bash
docker compose up --build
```

## Core Services
- Frontend: 5173
- API Gateway: 8080
- Orchestrator: 8081
- Python Agents (OPENCLAW): 8090
- Voice Service: 8091
- Mock AA Provider: 8092
- AA Connector Service: 8093
- Kafka: 9092
- PostgreSQL: 5432
- Redis: 6379
- Neo4j: 7474/7687
- Qdrant: 6333

## Mock RBI AA Simulation

### Implemented Modules
- `mock-aa-provider/`
  - Consent flow simulation
  - Account simulation (Savings/Salary/Credit Card/Loan/Investment)
  - 6-month realistic transaction generator
  - Balance snapshots
  - Fraud pattern simulation
  - Salary and bonus simulation
  - Kafka event publisher
  - Webhook simulation endpoint
  - Sample user profiles
- `aa-connector-service/`
  - `AAConsentController`
  - `AAFetchController`
  - `FinancialDataNormalizer`
  - `KafkaPublisher`
  - `ConsentAuditService`
  - DTOs

### Kafka Topics
- `financial-data-events`
- `fraud-events`
- `salary-events`
- `balance-events`
- `investment-events`
- `consent-events`
- `notification-events`

### Consent + Fetch Demo
1. Request consent:
```bash
curl -X POST http://localhost:8093/aa/consents/request \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-salaried-001","purpose":"FINANCIAL_ANALYSIS","durationDays":30}'
```
2. Approve consent:
```bash
curl -X POST http://localhost:8093/aa/consents/<CONSENT_TOKEN>/approve
```
3. Fetch data and publish normalized events:
```bash
curl -X POST http://localhost:8093/aa/fetch/data \
  -H "Content-Type: application/json" \
  -d '{"consentToken":"<CONSENT_TOKEN>","userId":"user-salaried-001"}'
```

## Digital Twin APIs (JWT protected)
- `GET /api/aa/twin-summary`
- `GET /api/aa/spending-insights`
- `GET /api/aa/fraud-alerts`

## Frontend Integration
- Financial Twin page renders dynamic health/savings/risk scores.
- Fraud Intelligence page renders live high-risk transactions.
- Dashboard renders AA-influenced financial health metrics.
- Voice Assistant answers with context from live AA insights.

## Swagger
- API Gateway: http://localhost:8080/swagger-ui.html
- AA Connector Service: http://localhost:8093/swagger-ui.html

## Hackathon Flow
1. Mock AA streams realistic financial events.
2. AA Connector manages consent and data fetch session.
3. Kafka propagates events to gateway/agents.
4. OPENCLAW agents reason and emit autonomous decisions.
5. Dashboard and voice UI update continuously.
