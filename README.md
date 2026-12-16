# Volunteer Disaster Relief Coordination System

A full-stack disaster relief coordination platform built with **React + Vite (JavaScript & CSS)**, **Java 25 + Spring Boot 4 (Spring Security, JWT, BCrypt, Spring Data JPA)**, and **MySQL 8.0.46**.

## Overview & Purpose
During floods, cyclones, earthquakes, and other emergencies, manual coordination delays relief delivery. This platform centralizes disaster tracking, affected-area prioritization, skill-matched & workload-balanced volunteer assignment, relief task progress tracking, resource inventory & allocations, emergency SOS alerts, notifications, and operational analytics across three roles:

- **ADMIN:** Manages users, verifies volunteers, manages disasters, affected areas, relief tasks, resources, SOS alerts, and system reports.
- **VOLUNTEER:** Registers, maintains skills/experience/availability, views suitable tasks, accepts/rejects assignments, updates progress, views task history, sends SOS alerts, and reads notifications.
- **RELIEF_COORDINATOR:** Monitors disasters and affected areas, matches & assigns volunteers with workload balancing, monitors tasks, allocates resources, responds to SOS alerts, and reviews reports.

## Technology Stack
- **Frontend:** React, Vite, JavaScript, HTML5, CSS3, React Router, Axios
- **Backend:** Java 25, Spring Boot 4.0.10, Spring Web, Spring Security, Spring Data JPA, Hibernate, JWT, BCrypt, Jakarta Bean Validation, Maven Wrapper (`mvnw.cmd`)
- **Database:** MySQL 8.0.46 (`volunteer_disaster`)

## Documentation
- [Environment Setup](./ENVIRONMENT_SETUP.md)
- [System Architecture](./docs/architecture.md)
- [Database Design](./docs/database-design.md)
- [API Endpoints](./docs/api-endpoints.md)
- [Testing Guide](./docs/testing.md)
- [Migration Plan](./docs/migration-plan.md)
- [Changelog](./CHANGELOG.md)

## Future Scope (Not Yet Implemented)
- AI-based Volunteer Recommendation
- AI-based Demand Prediction
- IoT Disaster Monitoring
- GPS Location Tracking
- Predictive Resource Allocation

## Limitations
The platform does not provide direct medical treatment, physical rescue operations, or replace official government emergency response systems.
