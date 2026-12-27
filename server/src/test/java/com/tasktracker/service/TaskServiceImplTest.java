package com.tasktracker.service;

import com.tasktracker.dto.TaskMapper;
import com.tasktracker.dto.TaskRequestDTO;
import com.tasktracker.dto.TaskResponseDTO;
import com.tasktracker.entity.Task;
import com.tasktracker.entity.TaskStatus;
import com.tasktracker.exception.TaskNotFoundException;
import com.tasktracker.repository.TaskRepository;
import com.tasktracker.service.impl.TaskServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    @Mock
    private TaskRepository taskRepository;

    @Spy
    private TaskMapper taskMapper = new TaskMapper();

    @InjectMocks
    private TaskServiceImpl taskService;

    @Test
    @DisplayName("createTask - should create task successfully with provided status")
    void createTask_Success() {
        LocalDate dueDate = LocalDate.of(2026, 12, 31);
        TaskRequestDTO request = TaskRequestDTO.builder()
                .title("Finish REST API")
                .description("Build CRUD endpoints")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(dueDate)
                .build();

        Task savedTask = Task.builder()
                .id(1L)
                .title("Finish REST API")
                .description("Build CRUD endpoints")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(dueDate)
                .build();

        when(taskRepository.save(any(Task.class))).thenReturn(savedTask);

        TaskResponseDTO response = taskService.createTask(request);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getTitle()).isEqualTo("Finish REST API");
        assertThat(response.getDescription()).isEqualTo("Build CRUD endpoints");
        assertThat(response.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
        assertThat(response.getDueDate()).isEqualTo(dueDate);

        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);
        verify(taskRepository, times(1)).save(taskCaptor.capture());
        assertThat(taskCaptor.getValue().getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);
    }

    @Test
    @DisplayName("createTask - should default status to TODO when status is null")
    void createTask_DefaultsStatusToTodo() {
        TaskRequestDTO request = TaskRequestDTO.builder()
                .title("Write documentation")
                .description("Draft README.md")
                .status(null)
                .build();

        Task savedTask = Task.builder()
                .id(2L)
                .title("Write documentation")
                .description("Draft README.md")
                .status(TaskStatus.TODO)
                .build();

        when(taskRepository.save(any(Task.class))).thenReturn(savedTask);

        TaskResponseDTO response = taskService.createTask(request);

        assertThat(response.getStatus()).isEqualTo(TaskStatus.TODO);

        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);
        verify(taskRepository, times(1)).save(taskCaptor.capture());
        assertThat(taskCaptor.getValue().getStatus()).isEqualTo(TaskStatus.TODO);
    }

    @Test
    @DisplayName("getAllTasks - should return multiple tasks")
    void getAllTasks_ReturnsMultipleTasks() {
        Task task1 = Task.builder()
                .id(1L)
                .title("Task One")
                .description("First task")
                .status(TaskStatus.TODO)
                .build();
        Task task2 = Task.builder()
                .id(2L)
                .title("Task Two")
                .description("Second task")
                .status(TaskStatus.COMPLETED)
                .build();

        when(taskRepository.findAll()).thenReturn(List.of(task1, task2));

        List<TaskResponseDTO> responses = taskService.getAllTasks();

        assertThat(responses).hasSize(2);
        assertThat(responses.get(0).getId()).isEqualTo(1L);
        assertThat(responses.get(0).getTitle()).isEqualTo("Task One");
        assertThat(responses.get(1).getId()).isEqualTo(2L);
        assertThat(responses.get(1).getStatus()).isEqualTo(TaskStatus.COMPLETED);

        verify(taskRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("getAllTasks - should return empty list when no tasks exist")
    void getAllTasks_ReturnsEmptyList() {
        when(taskRepository.findAll()).thenReturn(Collections.emptyList());

        List<TaskResponseDTO> responses = taskService.getAllTasks();

        assertThat(responses).isEmpty();
        verify(taskRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("getTaskById - should return task when ID exists")
    void getTaskById_Success() {
        Task existingTask = Task.builder()
                .id(10L)
                .title("Learn Spring Boot")
                .description("Practice Mockito")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(LocalDate.of(2026, 12, 30))
                .build();

        when(taskRepository.findById(10L)).thenReturn(Optional.of(existingTask));

        TaskResponseDTO response = taskService.getTaskById(10L);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(10L);
        assertThat(response.getTitle()).isEqualTo("Learn Spring Boot");
        assertThat(response.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);

        verify(taskRepository, times(1)).findById(10L);
    }

    @Test
    @DisplayName("getTaskById - should throw TaskNotFoundException when ID does not exist")
    void getTaskById_ThrowsTaskNotFoundException() {
        when(taskRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> taskService.getTaskById(99L))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessage("Task not found with id: 99");

        verify(taskRepository, times(1)).findById(99L);
    }

    @Test
    @DisplayName("updateTask - should update existing task successfully")
    void updateTask_Success() {
        LocalDate newDueDate = LocalDate.of(2027, 1, 15);
        Task existingTask = Task.builder()
                .id(5L)
                .title("Old Title")
                .description("Old Description")
                .status(TaskStatus.TODO)
                .dueDate(LocalDate.of(2026, 12, 28))
                .build();

        TaskRequestDTO updateRequest = TaskRequestDTO.builder()
                .title("New Title")
                .description("New Description")
                .status(TaskStatus.COMPLETED)
                .dueDate(newDueDate)
                .build();

        when(taskRepository.findById(5L)).thenReturn(Optional.of(existingTask));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponseDTO response = taskService.updateTask(5L, updateRequest);

        assertThat(response.getId()).isEqualTo(5L);
        assertThat(response.getTitle()).isEqualTo("New Title");
        assertThat(response.getDescription()).isEqualTo("New Description");
        assertThat(response.getStatus()).isEqualTo(TaskStatus.COMPLETED);
        assertThat(response.getDueDate()).isEqualTo(newDueDate);

        verify(taskRepository, times(1)).findById(5L);
        verify(taskRepository, times(1)).save(existingTask);
    }

    @Test
    @DisplayName("updateTask - should preserve existing status when incoming status is null")
    void updateTask_PreservesExistingStatusWhenNull() {
        Task existingTask = Task.builder()
                .id(6L)
                .title("Initial Title")
                .description("Initial Description")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(LocalDate.of(2026, 12, 29))
                .build();

        TaskRequestDTO updateRequest = TaskRequestDTO.builder()
                .title("Updated Title")
                .description("Updated Description")
                .status(null)
                .dueDate(LocalDate.of(2027, 1, 5))
                .build();

        when(taskRepository.findById(6L)).thenReturn(Optional.of(existingTask));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));

        TaskResponseDTO response = taskService.updateTask(6L, updateRequest);

        assertThat(response.getId()).isEqualTo(6L);
        assertThat(response.getTitle()).isEqualTo("Updated Title");
        assertThat(response.getStatus()).isEqualTo(TaskStatus.IN_PROGRESS);

        verify(taskRepository, times(1)).findById(6L);
        verify(taskRepository, times(1)).save(existingTask);
    }

    @Test
    @DisplayName("updateTask - should throw TaskNotFoundException when ID does not exist")
    void updateTask_ThrowsTaskNotFoundException() {
        TaskRequestDTO updateRequest = TaskRequestDTO.builder()
                .title("Updated Title")
                .build();

        when(taskRepository.findById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> taskService.updateTask(404L, updateRequest))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessage("Task not found with id: 404");

        verify(taskRepository, times(1)).findById(404L);
        verify(taskRepository, never()).save(any(Task.class));
    }

    @Test
    @DisplayName("deleteTask - should delete task successfully when ID exists")
    void deleteTask_Success() {
        Task existingTask = Task.builder()
                .id(7L)
                .title("Delete Me")
                .status(TaskStatus.TODO)
                .build();

        when(taskRepository.findById(7L)).thenReturn(Optional.of(existingTask));

        taskService.deleteTask(7L);

        verify(taskRepository, times(1)).findById(7L);
        verify(taskRepository, times(1)).delete(existingTask);
    }

    @Test
    @DisplayName("deleteTask - should throw TaskNotFoundException when ID does not exist")
    void deleteTask_ThrowsTaskNotFoundException() {
        when(taskRepository.findById(77L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> taskService.deleteTask(77L))
                .isInstanceOf(TaskNotFoundException.class)
                .hasMessage("Task not found with id: 77");

        verify(taskRepository, times(1)).findById(77L);
        verify(taskRepository, never()).delete(any(Task.class));
    }
}
