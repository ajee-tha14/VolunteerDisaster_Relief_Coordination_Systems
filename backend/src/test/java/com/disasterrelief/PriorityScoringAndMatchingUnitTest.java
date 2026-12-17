package com.disasterrelief;

import static org.assertj.core.api.Assertions.assertThat;

import com.disasterrelief.entity.VolunteerAvailabilityConverter;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.service.PriorityScoringService;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class PriorityScoringAndMatchingUnitTest {

    @Test
    void calculatesCriticalScoreForHighSeverityUrgencyPopulationAndMedicalSupport() {
        PriorityScoringService service = new PriorityScoringService(3.5, 3.5, 20.0, 500.0, 10.0);
        BigDecimal score = service.calculateScore(15000, 9, 9, "Medical, Water, Evacuation");
        assertThat(score.doubleValue()).isGreaterThanOrEqualTo(75.0);
        assertThat(service.classify(score)).isEqualTo(PriorityLevel.CRITICAL);
    }

    @Test
    void calculatesLowScoreForSmallImpact() {
        PriorityScoringService service = new PriorityScoringService(3.5, 3.5, 20.0, 500.0, 10.0);
        BigDecimal score = service.calculateScore(50, 2, 2, "");
        assertThat(score.doubleValue()).isLessThan(25.0);
        assertThat(service.classify(score)).isEqualTo(PriorityLevel.LOW);
    }

    @Test
    void mapsLegacyAvailabilityStringsSafely() {
        VolunteerAvailabilityConverter converter = new VolunteerAvailabilityConverter();
        assertThat(converter.convertToEntityAttribute("Weekends")).isEqualTo(VolunteerAvailability.AVAILABLE);
        assertThat(converter.convertToEntityAttribute("Weekdays")).isEqualTo(VolunteerAvailability.AVAILABLE);
        assertThat(converter.convertToEntityAttribute("BUSY")).isEqualTo(VolunteerAvailability.BUSY);
        assertThat(converter.convertToEntityAttribute("unavailable")).isEqualTo(VolunteerAvailability.UNAVAILABLE);
    }
}
