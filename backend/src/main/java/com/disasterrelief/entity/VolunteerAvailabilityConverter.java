package com.disasterrelief.entity;

import com.disasterrelief.enums.VolunteerAvailability;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import java.util.Locale;

@Converter
public class VolunteerAvailabilityConverter implements AttributeConverter<VolunteerAvailability, String> {

    @Override
    public String convertToDatabaseColumn(VolunteerAvailability attribute) {
        return attribute != null ? attribute.name() : VolunteerAvailability.AVAILABLE.name();
    }

    @Override
    public VolunteerAvailability convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return VolunteerAvailability.AVAILABLE;
        }
        String normalized = dbData.trim().toUpperCase(Locale.ROOT);
        if ("BUSY".equals(normalized)) {
            return VolunteerAvailability.BUSY;
        }
        if ("UNAVAILABLE".equals(normalized)) {
            return VolunteerAvailability.UNAVAILABLE;
        }
        return VolunteerAvailability.AVAILABLE;
    }
}
