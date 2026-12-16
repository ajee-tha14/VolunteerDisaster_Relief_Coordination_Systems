package com.disasterrelief.entity;

import com.disasterrelief.enums.PriorityLevel;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "affected_areas")
public class AffectedArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disaster_id", nullable = false)
    private Disaster disaster;

    @Column(name = "area_name", nullable = false, length = 160)
    private String areaName;

    @Column(nullable = false, length = 255)
    private String location;

    @Column(name = "population_affected", nullable = false)
    private Integer populationAffected = 0;

    @Column(name = "severity_score", nullable = false)
    private Integer severityScore = 5;

    @Column(name = "urgency_score", nullable = false)
    private Integer urgencyScore = 5;

    @Column(name = "priority_score", nullable = false, precision = 6, scale = 2)
    private BigDecimal priorityScore = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority_level", nullable = false, length = 30)
    private PriorityLevel priorityLevel = PriorityLevel.MEDIUM;

    @Column(name = "required_support", columnDefinition = "TEXT")
    private String requiredSupport;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (this.populationAffected == null) this.populationAffected = 0;
        if (this.severityScore == null) this.severityScore = 5;
        if (this.urgencyScore == null) this.urgencyScore = 5;
        if (this.priorityScore == null) this.priorityScore = BigDecimal.ZERO;
        if (this.priorityLevel == null) this.priorityLevel = PriorityLevel.MEDIUM;
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Disaster getDisaster() { return disaster; }
    public void setDisaster(Disaster disaster) { this.disaster = disaster; }
    public String getAreaName() { return areaName; }
    public void setAreaName(String areaName) { this.areaName = areaName; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public Integer getPopulationAffected() { return populationAffected; }
    public void setPopulationAffected(Integer populationAffected) { this.populationAffected = populationAffected; }
    public Integer getSeverityScore() { return severityScore; }
    public void setSeverityScore(Integer severityScore) { this.severityScore = severityScore; }
    public Integer getUrgencyScore() { return urgencyScore; }
    public void setUrgencyScore(Integer urgencyScore) { this.urgencyScore = urgencyScore; }
    public BigDecimal getPriorityScore() { return priorityScore; }
    public void setPriorityScore(BigDecimal priorityScore) { this.priorityScore = priorityScore; }
    public PriorityLevel getPriorityLevel() { return priorityLevel; }
    public void setPriorityLevel(PriorityLevel priorityLevel) { this.priorityLevel = priorityLevel; }
    public String getRequiredSupport() { return requiredSupport; }
    public void setRequiredSupport(String requiredSupport) { this.requiredSupport = requiredSupport; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
