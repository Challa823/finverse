package com.finverse.gateway.service;

import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.stream.Collectors;

@Service
public class AATwinService {
  private final List<Map<String, Object>> transactions = new CopyOnWriteArrayList<>();

  public void ingest(Map<String, Object> tx) {
    transactions.add(tx);
    if (transactions.size() > 6000) {
      transactions.remove(0);
    }
  }

  public List<Map<String, Object>> latest(int limit) {
    int start = Math.max(0, transactions.size() - limit);
    return transactions.subList(start, transactions.size());
  }

  public Map<String, Object> twinSummary() {
    List<Map<String, Object>> tx = latest(1200);
    double income = sum(tx, "CREDIT");
    double expense = sum(tx, "DEBIT");
    double invest = sumByCategory(tx, "INVESTMENT");
    double emi = sumByCategory(tx, "EMI");
    long fraudCount = tx.stream().filter(t -> "FRAUD".equalsIgnoreCase(String.valueOf(t.get("category"))) || parseInt(t.get("riskScore")) > 85).count();
    double monthlyIncome = Math.max(1, income / 6.0);
    double monthlyExpense = expense / 6.0;
    double savingsRatio = Math.max(0, (monthlyIncome - monthlyExpense) / monthlyIncome);
    double emiStress = Math.min(100, (emi / Math.max(1, income)) * 600);
    double fraudRisk = Math.min(100, fraudCount * 7 + avgRisk(tx) * 0.5);
    double investmentReadiness = Math.min(100, savingsRatio * 100 * 1.1);
    double health = Math.max(0, 100 - (emiStress * 0.35 + fraudRisk * 0.35 + (1 - savingsRatio) * 40));

    return Map.of(
      "financialHealthScore", round(health),
      "monthlySpending", round(monthlyExpense),
      "incomeStability", round(stabilityScore(tx)),
      "savingsRatio", round(savingsRatio * 100),
      "investmentReadiness", round(investmentReadiness),
      "fraudRiskScore", round(fraudRisk),
      "emiStressScore", round(emiStress),
      "recentInvestment", round(invest)
    );
  }

  public Map<String, Double> spendingByCategoryCurrentMonth() {
    LocalDate start = LocalDate.now(ZoneOffset.UTC).withDayOfMonth(1);
    Map<String, Double> agg = new HashMap<>();
    for (Map<String, Object> t : latest(1000)) {
      Instant ts = parseInstant(String.valueOf(t.get("timestamp")));
      if (ts.atZone(ZoneOffset.UTC).toLocalDate().isBefore(start)) continue;
      if (!"DEBIT".equalsIgnoreCase(String.valueOf(t.get("type")))) continue;
      String cat = String.valueOf(t.getOrDefault("category", "OTHER"));
      agg.put(cat, agg.getOrDefault(cat, 0.0) + parseDouble(t.get("amount")));
    }
    return agg.entrySet().stream().collect(Collectors.toMap(Map.Entry::getKey, e -> round(e.getValue())));
  }

  public List<Map<String, Object>> fraudAlerts() {
    return latest(800).stream()
      .filter(t -> "FRAUD".equalsIgnoreCase(String.valueOf(t.get("category"))) || parseInt(t.get("riskScore")) > 80)
      .sorted(Comparator.comparing((Map<String, Object> m) -> String.valueOf(m.get("timestamp"))).reversed())
      .limit(25)
      .toList();
  }

  private double sum(List<Map<String, Object>> tx, String type) {
    return tx.stream().filter(t -> type.equalsIgnoreCase(String.valueOf(t.get("type")))).mapToDouble(t -> parseDouble(t.get("amount"))).sum();
  }
  private double sumByCategory(List<Map<String, Object>> tx, String category) {
    return tx.stream().filter(t -> category.equalsIgnoreCase(String.valueOf(t.get("category")))).mapToDouble(t -> parseDouble(t.get("amount"))).sum();
  }
  private double avgRisk(List<Map<String, Object>> tx) {
    return tx.stream().mapToInt(t -> parseInt(t.get("riskScore"))).average().orElse(12);
  }
  private double stabilityScore(List<Map<String, Object>> tx) {
    Map<String, Double> monthlySalary = new HashMap<>();
    for (Map<String, Object> t : tx) {
      if (!"SALARY".equalsIgnoreCase(String.valueOf(t.get("category")))) continue;
      Instant instant = parseInstant(String.valueOf(t.get("timestamp")));
      String month = instant.atZone(ZoneOffset.UTC).getYear() + "-" + instant.atZone(ZoneOffset.UTC).getMonthValue();
      monthlySalary.put(month, monthlySalary.getOrDefault(month, 0.0) + parseDouble(t.get("amount")));
    }
    if (monthlySalary.size() < 2) return 70;
    List<Double> v = new ArrayList<>(monthlySalary.values());
    double mean = v.stream().mapToDouble(d -> d).average().orElse(1);
    double var = v.stream().mapToDouble(d -> (d - mean) * (d - mean)).average().orElse(0);
    double cv = Math.sqrt(var) / mean;
    return Math.max(0, Math.min(100, 100 - cv * 100));
  }
  private int parseInt(Object v) { try { return Integer.parseInt(String.valueOf(v)); } catch (Exception e) { return 0; } }
  private double parseDouble(Object v) { try { return Double.parseDouble(String.valueOf(v)); } catch (Exception e) { return 0; } }
  private Instant parseInstant(String text) { try { return Instant.parse(text); } catch (Exception e) { return Instant.now(); } }
  private double round(double v) { return Math.round(v * 100.0) / 100.0; }
}
