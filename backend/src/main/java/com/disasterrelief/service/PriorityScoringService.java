package com.disasterrelief.service;

import com.disasterrelief.enums.PriorityLevel;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Computes deterministic priority scores for affected areas using configurable weights:
 * score = (severityScore * severityWeight)
 *       + (urgencyScore * urgencyWeight)
 *       + min(populationMaxBonus, populationAffected / populationDivisor)
 *       + supportBonus (up to supportMaxBonus based on critical support needs in requiredSupport).
 */
@Service
public class PriorityScoringService {

    private final double severityWeight;
    private final double urgencyWeight;
    private final double populationMaxBonus;
    private final double populationDivisor;
    private final double supportMaxBonus;

    public PriorityScoringService(
            @Value("${app.scoring.severity-weight:3.5}") double severityWeight,
            @Value("${app.scoring.urgency-weight:3.5}") double urgencyWeight,
            @Value("${app.scoring.population-max-bonus:20.0}") double populationMaxBonus,
            @Value("${app.scoring.population-divisor:500.0}") double populationDivisor,
            @Value("${app.scoring.support-max-bonus:10.0}") double supportMaxBonus) {
        this.severityWeight = severityWeight;
        this.urgencyWeight = urgencyWeight;
        this.populationMaxBonus = populationMaxBonus;
        this.populationDivisor = populationDivisor > 0 ? populationDivisor : 500.0;
        this.supportMaxBonus = supportMaxBonus;
    }

    public BigDecimal calculateScore(int populationAffected, int severityScore, int urgencyScore, String requiredSupport) {
        double sevComponent = Math.max(1, Math.min(10, severityScore)) * severityWeight;
        double urgComponent = Math.max(1, Math.min(10, urgencyScore)) * urgencyWeight;
        double popComponent = Math.min(populationMaxBonus, Math.max(0, populationAffected) / populationDivisor);
        double supComponent = calculateSupportBonus(requiredSupport);
        double total = Math.min(100.0, sevComponent + urgComponent + popComponent + supComponent);
        return BigDecimal.valueOf(total).setScale(2, RoundingMode.HALF_UP);
    }

    public PriorityLevel classify(BigDecimal score) {
        double val = score != null ? score.doubleValue() : 0.0;
        if (val >= 75.0) return PriorityLevel.CRITICAL;
        if (val >= 50.0) return PriorityLevel.HIGH;
        if (val >= 25.0) return PriorityLevel.MEDIUM;
        return PriorityLevel.LOW;
    }

    private double calculateSupportBonus(String requiredSupport) {
        if (requiredSupport == null || requiredSupport.isBlank()) {
            return 0.0;
        }
        String text = requiredSupport.toLowerCase(Locale.ROOT);
        double bonus = 2.0;
        if (text.contains("medical") || text.contains("first aid")) bonus += 3.0;
        if (text.contains("water") || text.contains("food")) bonus += 2.5;
        if (text.contains("shelter") || text.contains("evacuation") || text.contains("rescue")) bonus += 2.5;
        return Math.min(supportMaxBonus, bonus);
    }
}
