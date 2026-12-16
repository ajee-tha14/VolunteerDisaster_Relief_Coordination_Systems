package com.disasterrelief.entity;

import com.disasterrelief.enums.ResourceStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "resources")
public class Resource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(name = "quantity_available", nullable = false)
    private Integer quantityAvailable = 0;

    @Column(nullable = false, length = 40)
    private String unit = "units";

    @Column(name = "minimum_threshold", nullable = false)
    private Integer minimumThreshold = 10;

    @Column(name = "storage_location", nullable = false, length = 255)
    private String storageLocation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ResourceStatus status = ResourceStatus.AVAILABLE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        if (this.quantityAvailable == null) this.quantityAvailable = 0;
        if (this.minimumThreshold == null) this.minimumThreshold = 10;
        if (this.unit == null || this.unit.isBlank()) this.unit = "units";
        recomputeStatus();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        recomputeStatus();
        this.updatedAt = LocalDateTime.now();
    }

    public void recomputeStatus() {
        int qty = this.quantityAvailable != null ? this.quantityAvailable : 0;
        int min = this.minimumThreshold != null ? this.minimumThreshold : 10;
        if (qty <= 0) {
            this.status = ResourceStatus.DEPLETED;
        } else if (qty <= min) {
            this.status = ResourceStatus.LOW_STOCK;
        } else {
            this.status = ResourceStatus.AVAILABLE;
        }
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getQuantityAvailable() { return quantityAvailable; }
    public void setQuantityAvailable(Integer quantityAvailable) { this.quantityAvailable = quantityAvailable; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public Integer getMinimumThreshold() { return minimumThreshold; }
    public void setMinimumThreshold(Integer minimumThreshold) { this.minimumThreshold = minimumThreshold; }
    public String getStorageLocation() { return storageLocation; }
    public void setStorageLocation(String storageLocation) { this.storageLocation = storageLocation; }
    public ResourceStatus getStatus() { return status; }
    public void setStatus(ResourceStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
