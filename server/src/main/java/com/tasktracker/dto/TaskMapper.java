package com.tasktracker.dto;

import com.tasktracker.entity.Task;
import com.tasktracker.entity.TaskStatus;
import org.springframework.stereotype.Component;

@Component
public class TaskMapper {

    public Task toEntity(TaskRequestDTO dto) {
        if (dto == null) {
            return null;
        }
        return Task.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .status(dto.getStatus() != null ? dto.getStatus() : TaskStatus.TODO)
                .dueDate(dto.getDueDate())
                .build();
    }

    public TaskResponseDTO toResponseDTO(Task task) {
        if (task == null) {
            return null;
        }
        return TaskResponseDTO.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .dueDate(task.getDueDate())
                .build();
    }

    public void updateEntityFromDTO(TaskRequestDTO dto, Task existingTask) {
        existingTask.setTitle(dto.getTitle());
        existingTask.setDescription(dto.getDescription());
        if (dto.getStatus() != null) {
            existingTask.setStatus(dto.getStatus());
        }
        existingTask.setDueDate(dto.getDueDate());
    }
}
