package com.disasterrelief.service;

import com.disasterrelief.dto.ReliefTaskRequest;
import com.disasterrelief.dto.ReliefTaskResponse;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.ReliefTaskRepository;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReliefTaskService {

    private final ReliefTaskRepository taskRepository;
    private final AffectedAreaService areaService;
    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;

    public ReliefTaskService(
            ReliefTaskRepository taskRepository,
            AffectedAreaService areaService,
            UserRepository userRepository,
            VolunteerProfileRepository volunteerProfileRepository) {
        this.taskRepository = taskRepository;
        this.areaService = areaService;
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
    }

    public List<ReliefTaskResponse> list(
            TaskStatus status,
            PriorityLevel priority,
            Integer areaId,
            String skill,
            String search) {
        String skillQuery = normalize(skill);
        String q = normalize(search);

        return taskRepository.findAll().stream()
                .filter(t -> status == null || t.getStatus() == status)
                .filter(t -> priority == null || t.getPriority() == priority)
                .filter(t -> areaId == null || (t.getArea() != null && t.getArea().getId().equals(areaId)))
                .filter(t -> skillQuery.isEmpty() || normalize(t.getRequiredSkill()).contains(skillQuery))
                .filter(t -> q.isEmpty()
                        || normalize(t.getTitle()).contains(q)
                        || normalize(t.getLocation()).contains(q)
                        || normalize(t.getRequiredSkill()).contains(q))
                .sorted(Comparator.comparing(ReliefTask::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(ReliefTaskResponse::from)
                .toList();
    }

    public List<ReliefTaskResponse> listAvailableForVolunteer(Integer userId, String search) {
        String skills = volunteerProfileRepository.findByUserId(userId)
                .map(VolunteerProfile::getSkills)
                .map(this::normalize)
                .orElse("");
        String q = normalize(search);

        return taskRepository.findByStatusOrderByCreatedAtDesc(TaskStatus.OPEN).stream()
                .filter(t -> q.isEmpty()
                        || normalize(t.getTitle()).contains(q)
                        || normalize(t.getRequiredSkill()).contains(q)
                        || normalize(t.getLocation()).contains(q))
                .sorted(Comparator
                        .comparing((ReliefTask t) -> matchesVolunteerSkill(skills, normalize(t.getRequiredSkill())) ? 0 : 1)
                        .thenComparing(t -> t.getPriority().ordinal()))
                .map(ReliefTaskResponse::from)
                .toList();
    }

    @Transactional
    public ReliefTaskResponse create(Integer creatorUserId, ReliefTaskRequest req) {
        User creator = userRepository.findById(creatorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Creator user not found."));
        ReliefTask task = new ReliefTask();
        task.setCreatedBy(creator);
        applyFields(task, req);
        task.setStatus(TaskStatus.OPEN);
        return ReliefTaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public ReliefTaskResponse update(Integer id, ReliefTaskRequest req) {
        ReliefTask task = findEntity(id);
        applyFields(task, req);
        return ReliefTaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public ReliefTaskResponse verifyCompletion(Integer id) {
        ReliefTask task = findEntity(id);
        if (task.getStatus() != TaskStatus.COMPLETED) {
            throw new BadRequestException("Only COMPLETED tasks can be marked as VERIFIED.");
        }
        task.setStatus(TaskStatus.VERIFIED);
        return ReliefTaskResponse.from(taskRepository.save(task));
    }

    @Transactional
    public void delete(Integer id) {
        ReliefTask task = findEntity(id);
        taskRepository.delete(task);
    }

    public ReliefTask findEntity(Integer id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Relief task not found with id: " + id));
    }

    private void applyFields(ReliefTask task, ReliefTaskRequest req) {
        if (req.areaId() != null) {
            AffectedArea area = areaService.findEntity(req.areaId());
            task.setArea(area);
            if (req.location() == null || req.location().isBlank()) {
                task.setLocation(area.getLocation());
            }
        } else {
            task.setArea(null);
        }
        task.setTitle(req.title().trim());
        task.setDescription(req.description() != null ? req.description().trim() : null);
        if (req.location() != null && !req.location().isBlank()) {
            task.setLocation(req.location().trim());
        }
        task.setTime(req.time() != null ? req.time().trim() : null);
        task.setVolunteersNeeded(req.volunteersNeeded() != null ? req.volunteersNeeded() : 1);
        task.setRequiredSkill(req.requiredSkill().trim());
        task.setPriority(req.priority());
        task.setDueDate(req.dueDate());
    }

    private boolean matchesVolunteerSkill(String volunteerSkills, String requiredSkill) {
        if (volunteerSkills.isEmpty() || requiredSkill.isEmpty()) return false;
        if (volunteerSkills.contains(requiredSkill)) return true;
        for (String token : requiredSkill.split("[\\s,]+")) {
            if (token.length() >= 3 && volunteerSkills.contains(token)) return true;
        }
        return false;
    }

    private String normalize(String v) {
        return v == null ? "" : v.trim().toLowerCase(Locale.ROOT);
    }
}
