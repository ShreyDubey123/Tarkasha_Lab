package com.tasktracker.dto;

import com.tasktracker.entity.Task;
import com.tasktracker.entity.TaskStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

class TaskMapperTest {

    private final TaskMapper taskMapper = new TaskMapper();

    @Test
    @DisplayName("toEntity - should return null when DTO is null")
    void toEntity_NullInput() {
        assertThat(taskMapper.toEntity(null)).isNull();
    }

    @Test
    @DisplayName("toEntity - should map fields and default null status to TODO")
    void toEntity_DefaultsStatusToTodo() {
        LocalDate dueDate = LocalDate.of(2026, 12, 31);
        TaskRequestDTO dto = TaskRequestDTO.builder()
                .title("Test Task")
                .description("Test Description")
                .dueDate(dueDate)
                .build();

        Task entity = taskMapper.toEntity(dto);

        assertThat(entity).isNotNull();
        assertThat(entity.getTitle()).isEqualTo("Test Task");
        assertThat(entity.getDescription()).isEqualTo("Test Description");
        assertThat(entity.getStatus()).isEqualTo(TaskStatus.TODO);
        assertThat(entity.getDueDate()).isEqualTo(dueDate);
    }

    @Test
    @DisplayName("toResponseDTO - should return null when entity is null")
    void toResponseDTO_NullInput() {
        assertThat(taskMapper.toResponseDTO(null)).isNull();
    }

    @Test
    @DisplayName("toResponseDTO - should map entity fields accurately")
    void toResponseDTO_Success() {
        LocalDate dueDate = LocalDate.of(2027, 1, 15);
        Task entity = Task.builder()
                .id(42L)
                .title("Mapped Task")
                .description("Mapped Description")
                .status(TaskStatus.COMPLETED)
                .dueDate(dueDate)
                .build();

        TaskResponseDTO dto = taskMapper.toResponseDTO(entity);

        assertThat(dto).isNotNull();
        assertThat(dto.getId()).isEqualTo(42L);
        assertThat(dto.getTitle()).isEqualTo("Mapped Task");
        assertThat(dto.getDescription()).isEqualTo("Mapped Description");
        assertThat(dto.getStatus()).isEqualTo(TaskStatus.COMPLETED);
        assertThat(dto.getDueDate()).isEqualTo(dueDate);
    }

    @Test
    @DisplayName("updateEntityFromDTO - should update fields and keep existing status when DTO status is null")
    void updateEntityFromDTO_PreservesStatusWhenNull() {
        Task existingTask = Task.builder()
                .id(1L)
                .title("Old")
                .description("Old desc")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(LocalDate.of(2026, 12, 28))
                .build();

        TaskRequestDTO updateDto = TaskRequestDTO.builder()
                .title("New")
                .description("New desc")
                .status(null)
                .dueDate(LocalDate.of(2027, 2, 1))
                .build();

        taskMapper.updateEntityFromDTO(updateDto, existingTask);

        assertThat(existingTask.getId()).isEqualTo(1L);
        assertThat(existingTask.getTitle()).isEqualTo("New");
        assertThat(existingTask.getDescription()).isEqualTo("New desc");
        assertThat(existingTask.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(existingTask.getDueDate()).isEqualTo(LocalDate.of(2027, 2, 1));
    }
}
