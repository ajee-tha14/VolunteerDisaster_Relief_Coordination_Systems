package com.disasterrelief.service;

import com.disasterrelief.dto.AssignVolunteerRequest;
import com.disasterrelief.dto.TaskAssignmentResponse;
import com.disasterrelief.dto.TaskProgressRequest;
import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.entity.TaskAssignment;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.AssignmentStatus;
import com.disasterrelief.enums.NotificationType;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.exception.ConflictException;
import com.disasterrelief.exception.ResourceNotFoundException;
import com.disasterrelief.repository.ReliefTaskRepository;
import com.disasterrelief.repository.TaskAssignmentRepository;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.repository.VolunteerProfileRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskAssignmentService {

    private final TaskAssignmentRepository assignmentRepository;
    private final ReliefTaskRepository taskRepository;
    private final UserRepository userRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final VolunteerService volunteerService;
    private final NotificationService notificationService;

    public TaskAssignmentService(
            TaskAssignmentRepository assignmentRepository,
            ReliefTaskRepository taskRepository,
            UserRepository userRepository,
            VolunteerProfileRepository volunteerProfileRepository,
            VolunteerService volunteerService,
            NotificationService notificationService) {
        this.assignmentRepository = assignmentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.volunteerService = volunteerService;
        this.notificationService = notificationService;
    }

    public List<TaskAssignmentResponse> listAll() {
        return assignmentRepository.findAll().stream()
                .map(TaskAssignmentResponse::from)
                .toList();
    }

    public List<TaskAssignmentResponse> listMine(Integer userId) {
        return assignmentRepository.findByUserIdOrderByAssignedAtDesc(userId).stream()
                .map(TaskAssignmentResponse::from)
                .toList();
    }

    @Transactional
    public TaskAssignmentResponse assignVolunteer(Integer coordinatorUserId, AssignVolunteerRequest req) {
        ReliefTask task = taskRepository.findById(req.taskId())
                .orElseThrow(() -> new ResourceNotFoundException("Relief task not found."));
        if (task.getStatus() == TaskStatus.COMPLETED || task.getStatus() == TaskStatus.VERIFIED) {
            throw new BadRequestException("Cannot assign volunteers to a completed or verified task.");
        }

        User volunteerUser = userRepository.findById(req.volunteerUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer user not found."));
        if (volunteerUser.getRole() != Role.VOLUNTEER) {
            throw new BadRequestException("Selected user is not a volunteer.");
        }

        VolunteerProfile profile = volunteerProfileRepository.findByUserId(volunteerUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer profile not found."));
        if (profile.getVerificationStatus() != VerificationStatus.VERIFIED) {
            throw new BadRequestException("Volunteer must be VERIFIED before assignment.");
        }
        if (profile.getAvailability() != VolunteerAvailability.AVAILABLE) {
            throw new BadRequestException("Volunteer is currently not AVAILABLE.");
        }

        long activeCount = volunteerService.getActiveWorkload(volunteerUser.getId());
        if (activeCount >= volunteerService.getMaxActiveTasks()) {
            throw new BadRequestException("Volunteer has reached maximum active workload ("
                    + volunteerService.getMaxActiveTasks() + " tasks).");
        }

        if (assignmentRepository.existsByUserIdAndTaskId(volunteerUser.getId(), task.getId())) {
            throw new ConflictException("Volunteer is already assigned to this task.");
        }

        User coordinator = userRepository.findById(coordinatorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Coordinator not found."));

        TaskAssignment assignment = new TaskAssignment();
        assignment.setTask(task);
        assignment.setUser(volunteerUser);
        assignment.setVolunteer(profile);
        assignment.setAssignedBy(coordinator);
        assignment.setStatus(AssignmentStatus.ASSIGNED);
        assignment.setProgressPercent(0);
        assignment.setAssignedAt(LocalDateTime.now());
        TaskAssignment saved = assignmentRepository.save(assignment);

        if (task.getStatus() == TaskStatus.OPEN) {
            task.setStatus(TaskStatus.ASSIGNED);
            taskRepository.save(task);
        }

        notificationService.notifyUser(
                volunteerUser,
                "New Relief Task Assigned",
                "You have been assigned to task: " + task.getTitle(),
                NotificationType.TASK
        );

        return TaskAssignmentResponse.from(saved);
    }

    @Transactional
    public TaskAssignmentResponse acceptOpenTask(Integer volunteerUserId, Integer taskId) {
        ReliefTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Relief task not found."));
        if (task.getStatus() != TaskStatus.OPEN) {
            throw new BadRequestException("Only OPEN tasks can be self-accepted.");
        }

        long activeCount = volunteerService.getActiveWorkload(volunteerUserId);
        if (activeCount >= volunteerService.getMaxActiveTasks()) {
            throw new BadRequestException("Active workload limit reached (" + volunteerService.getMaxActiveTasks() + ").");
        }

        if (assignmentRepository.existsByUserIdAndTaskId(volunteerUserId, taskId)) {
            throw new ConflictException("You have already accepted this task.");
        }

        User volunteerUser = userRepository.findById(volunteerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Volunteer user not found."));
        VolunteerProfile profile = volunteerProfileRepository.findByUserId(volunteerUserId).orElse(null);

        TaskAssignment assignment = new TaskAssignment();
        assignment.setTask(task);
        assignment.setUser(volunteerUser);
        assignment.setVolunteer(profile);
        assignment.setStatus(AssignmentStatus.ACCEPTED);
        assignment.setProgressPercent(10);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setAcceptedAt(LocalDateTime.now());
        TaskAssignment saved = assignmentRepository.save(assignment);

        task.setStatus(TaskStatus.ACCEPTED);
        taskRepository.save(task);

        notificationService.notifyRoles(
                List.of(Role.ADMIN, Role.RELIEF_COORDINATOR),
                "Task Accepted by Volunteer",
                volunteerUser.getName() + " accepted task: " + task.getTitle(),
                NotificationType.TASK
        );

        return TaskAssignmentResponse.from(saved);
    }

    @Transactional
    public TaskAssignmentResponse updateProgress(Integer assignmentId, Integer actorUserId, TaskProgressRequest req) {
        TaskAssignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment not found."));

        User actor = userRepository.findById(actorUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (actor.getRole() == Role.VOLUNTEER && !assignment.getUser().getId().equals(actorUserId)) {
            throw new BadRequestException("Volunteers can only update their own assignments.");
        }

        validateTransition(assignment.getStatus(), req.status());

        assignment.setStatus(req.status());
        if (req.progressNotes() != null) {
            assignment.setProgressNotes(req.progressNotes().trim());
        }

        ReliefTask task = assignment.getTask();
        if (req.status() == AssignmentStatus.ACCEPTED) {
            assignment.setAcceptedAt(LocalDateTime.now());
            assignment.setProgressPercent(req.progressPercent() != null ? req.progressPercent() : 10);
            if (task.getStatus() == TaskStatus.ASSIGNED || task.getStatus() == TaskStatus.OPEN) {
                task.setStatus(TaskStatus.ACCEPTED);
            }
        } else if (req.status() == AssignmentStatus.IN_PROGRESS) {
            assignment.setProgressPercent(req.progressPercent() != null ? req.progressPercent() : 50);
            task.setStatus(TaskStatus.IN_PROGRESS);
        } else if (req.status() == AssignmentStatus.COMPLETED) {
            assignment.setProgressPercent(100);
            assignment.setCompletedAt(LocalDateTime.now());
            task.setStatus(TaskStatus.COMPLETED);
            notificationService.notifyRoles(
                    List.of(Role.ADMIN, Role.RELIEF_COORDINATOR),
                    "Task Completed — Ready for Verification",
                    assignment.getUser().getName() + " completed task: " + task.getTitle(),
                    NotificationType.TASK
            );
        } else if (req.status() == AssignmentStatus.REJECTED) {
            assignment.setProgressPercent(0);
            if (task.getStatus() == TaskStatus.ASSIGNED) {
                task.setStatus(TaskStatus.OPEN);
            }
        }

        taskRepository.save(task);
        return TaskAssignmentResponse.from(assignmentRepository.save(assignment));
    }

    private void validateTransition(AssignmentStatus current, AssignmentStatus next) {
        if (current == next) return;
        boolean valid = switch (current) {
            case ASSIGNED -> next == AssignmentStatus.ACCEPTED || next == AssignmentStatus.REJECTED;
            case ACCEPTED -> next == AssignmentStatus.IN_PROGRESS || next == AssignmentStatus.COMPLETED;
            case IN_PROGRESS -> next == AssignmentStatus.COMPLETED;
            case COMPLETED, REJECTED -> false;
        };
        if (!valid) {
            throw new BadRequestException("Invalid assignment status transition from " + current + " to " + next);
        }
    }
}
