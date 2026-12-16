package com.disasterrelief.service;

import com.disasterrelief.dto.DisasterRequest;
import com.disasterrelief.dto.DisasterResponse;
import com.disasterrelief.entity.Disaster;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.DisasterRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DisasterService {

    private final DisasterRepository disasterRepository;

    public DisasterService(DisasterRepository disasterRepository) {
        this.disasterRepository = disasterRepository;
    }

    public List<DisasterResponse> list(DisasterStatus status, Severity severity, String search) {
        String q = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        return disasterRepository.findAll().stream()
                .filter(d -> status == null || d.getStatus() == status)
                .filter(d -> severity == null || d.getSeverity() == severity)
                .filter(d -> q.isEmpty()
                        || d.getName().toLowerCase(Locale.ROOT).contains(q)
                        || d.getDisasterType().toLowerCase(Locale.ROOT).contains(q)
                        || d.getLocation().toLowerCase(Locale.ROOT).contains(q))
                .map(DisasterResponse::from)
                .toList();
    }

    public DisasterResponse getById(Integer id) {
        return DisasterResponse.from(findEntity(id));
    }

    @Transactional
    public DisasterResponse create(DisasterRequest req) {
        Disaster disaster = new Disaster();
        applyFields(disaster, req);
        if (disaster.getStatus() == null) {
            disaster.setStatus(DisasterStatus.ACTIVE);
        }
        return DisasterResponse.from(disasterRepository.save(disaster));
    }

    @Transactional
    public DisasterResponse update(Integer id, DisasterRequest req) {
        Disaster disaster = findEntity(id);
        applyFields(disaster, req);
        return DisasterResponse.from(disasterRepository.save(disaster));
    }

    @Transactional
    public void delete(Integer id) {
        Disaster disaster = findEntity(id);
        disasterRepository.delete(disaster);
    }

    public Disaster findEntity(Integer id) {
        return disasterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disaster not found with id: " + id));
    }

    private void applyFields(Disaster d, DisasterRequest req) {
        d.setName(req.name().trim());
        d.setDisasterType(req.disasterType().trim());
        d.setSeverity(req.severity());
        d.setStartDate(req.startDate());
        d.setLocation(req.location().trim());
        d.setDescription(req.description() != null ? req.description().trim() : null);
        if (req.status() != null) {
            d.setStatus(req.status());
        }
    }
}
