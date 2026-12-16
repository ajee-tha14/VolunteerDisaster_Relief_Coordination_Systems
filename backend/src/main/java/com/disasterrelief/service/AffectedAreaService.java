package com.disasterrelief.service;

import com.disasterrelief.dto.AffectedAreaRequest;
import com.disasterrelief.dto.AffectedAreaResponse;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.Disaster;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.AffectedAreaRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AffectedAreaService {

    private final AffectedAreaRepository areaRepository;
    private final DisasterService disasterService;
    private final PriorityScoringService scoringService;

    public AffectedAreaService(
            AffectedAreaRepository areaRepository,
            DisasterService disasterService,
            PriorityScoringService scoringService) {
        this.areaRepository = areaRepository;
        this.disasterService = disasterService;
        this.scoringService = scoringService;
    }

    public List<AffectedAreaResponse> list(Integer disasterId, PriorityLevel priorityLevel, String search) {
        List<AffectedArea> areas = disasterId != null
                ? areaRepository.findByDisasterIdOrderByPriorityScoreDesc(disasterId)
                : areaRepository.findAllByOrderByPriorityScoreDesc();

        String q = search != null ? search.trim().toLowerCase(Locale.ROOT) : "";
        return areas.stream()
                .filter(a -> priorityLevel == null || a.getPriorityLevel() == priorityLevel)
                .filter(a -> q.isEmpty()
                        || a.getAreaName().toLowerCase(Locale.ROOT).contains(q)
                        || a.getLocation().toLowerCase(Locale.ROOT).contains(q)
                        || a.getDisaster().getName().toLowerCase(Locale.ROOT).contains(q))
                .map(AffectedAreaResponse::from)
                .toList();
    }

    @Transactional
    public AffectedAreaResponse create(AffectedAreaRequest req) {
        AffectedArea area = new AffectedArea();
        applyAndScore(area, req);
        return AffectedAreaResponse.from(areaRepository.save(area));
    }

    @Transactional
    public AffectedAreaResponse update(Integer id, AffectedAreaRequest req) {
        AffectedArea area = findEntity(id);
        applyAndScore(area, req);
        return AffectedAreaResponse.from(areaRepository.save(area));
    }

    @Transactional
    public void delete(Integer id) {
        AffectedArea area = findEntity(id);
        areaRepository.delete(area);
    }

    public AffectedArea findEntity(Integer id) {
        return areaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Affected area not found with id: " + id));
    }

    private void applyAndScore(AffectedArea area, AffectedAreaRequest req) {
        Disaster disaster = disasterService.findEntity(req.disasterId());
        area.setDisaster(disaster);
        area.setAreaName(req.areaName().trim());
        area.setLocation(req.location().trim());
        area.setPopulationAffected(req.populationAffected());
        area.setSeverityScore(req.severityScore());
        area.setUrgencyScore(req.urgencyScore());
        area.setRequiredSupport(req.requiredSupport() != null ? req.requiredSupport().trim() : null);

        BigDecimal score = scoringService.calculateScore(
                req.populationAffected(),
                req.severityScore(),
                req.urgencyScore(),
                req.requiredSupport());
        area.setPriorityScore(score);
        area.setPriorityLevel(scoringService.classify(score));
    }
}
