$consent = Invoke-RestMethod -Method Post -Uri "http://localhost:8093/aa/consents/request" -ContentType "application/json" -Body '{"userId":"user-salaried-001","purpose":"FINANCIAL_ANALYSIS","durationDays":30}'
$token = $consent.consentToken
Invoke-RestMethod -Method Post -Uri "http://localhost:8093/aa/consents/$token/approve" | Out-Null
$fetch = Invoke-RestMethod -Method Post -Uri "http://localhost:8093/aa/fetch/data" -ContentType "application/json" -Body (@{consentToken=$token; userId="user-salaried-001"} | ConvertTo-Json)
Write-Host "AA data published. Session:" $fetch.sessionId "Events:" $fetch.publishedEvents
