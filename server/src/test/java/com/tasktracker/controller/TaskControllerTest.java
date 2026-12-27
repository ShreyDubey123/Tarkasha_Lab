package com.tasktracker.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tasktracker.config.CorsConfig;
import com.tasktracker.dto.TaskRequestDTO;
import com.tasktracker.dto.TaskResponseDTO;
import com.tasktracker.entity.TaskStatus;
import com.tasktracker.exception.TaskNotFoundException;
import com.tasktracker.service.TaskService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(TaskController.class)
@Import(CorsConfig.class)
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private TaskService taskService;

    @Test
    @DisplayName("POST /api/tasks - should create task and return 201")
    void createTask_Success() throws Exception {
        TaskRequestDTO request = TaskRequestDTO.builder()
                .title("Build Controller")
                .description("Implement REST endpoints")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(LocalDate.of(2026, 12, 31))
                .build();

        TaskResponseDTO response = TaskResponseDTO.builder()
                .id(1L)
                .title("Build Controller")
                .description("Implement REST endpoints")
                .status(TaskStatus.IN_PROGRESS)
                .dueDate(LocalDate.of(2026, 12, 31))
                .build();

        when(taskService.createTask(any(TaskRequestDTO.class))).thenReturn(response);

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.title").value("Build Controller"))
                .andExpect(jsonPath("$.description").value("Implement REST endpoints"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.dueDate").value("2026-12-31"));

        verify(taskService, times(1)).createTask(any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("POST /api/tasks - should return 400 when validation fails")
    void createTask_ValidationFailure() throws Exception {
        TaskRequestDTO invalidRequest = TaskRequestDTO.builder()
                .title("   ")
                .description("Missing title")
                .build();

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.fieldErrors.title").value("Title is required and cannot be blank"));

        verify(taskService, never()).createTask(any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("POST /api/tasks - should return 400 for invalid enum value in JSON")
    void createTask_InvalidEnumValue() throws Exception {
        String invalidJson = """
                {
                  "title": "Bad status task",
                  "status": "INVALID_STATUS"
                }
                """;

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").exists());

        verify(taskService, never()).createTask(any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("GET /api/tasks - should return all tasks with 200")
    void getAllTasks_Success() throws Exception {
        List<TaskResponseDTO> tasks = List.of(
                TaskResponseDTO.builder()
                        .id(1L)
                        .title("Task One")
                        .status(TaskStatus.TODO)
                        .build(),
                TaskResponseDTO.builder()
                        .id(2L)
                        .title("Task Two")
                        .status(TaskStatus.COMPLETED)
                        .build()
        );

        when(taskService.getAllTasks()).thenReturn(tasks);

        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(1L))
                .andExpect(jsonPath("$[0].title").value("Task One"))
                .andExpect(jsonPath("$[1].id").value(2L))
                .andExpect(jsonPath("$[1].status").value("COMPLETED"));

        verify(taskService, times(1)).getAllTasks();
    }

    @Test
    @DisplayName("GET /api/tasks/{id} - should return task when ID exists")
    void getTaskById_Success() throws Exception {
        TaskResponseDTO response = TaskResponseDTO.builder()
                .id(10L)
                .title("Study Spring MVC")
                .description("Prepare for interview")
                .status(TaskStatus.TODO)
                .build();

        when(taskService.getTaskById(10L)).thenReturn(response);

        mockMvc.perform(get("/api/tasks/{id}", 10L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(10L))
                .andExpect(jsonPath("$.title").value("Study Spring MVC"))
                .andExpect(jsonPath("$.status").value("TODO"));

        verify(taskService, times(1)).getTaskById(10L);
    }

    @Test
    @DisplayName("GET /api/tasks/{id} - should return 404 when task is missing")
    void getTaskById_NotFound() throws Exception {
        when(taskService.getTaskById(99L)).thenThrow(new TaskNotFoundException(99L));

        mockMvc.perform(get("/api/tasks/{id}", 99L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"))
                .andExpect(jsonPath("$.message").value("Task not found with id: 99"));

        verify(taskService, times(1)).getTaskById(99L);
    }

    @Test
    @DisplayName("PUT /api/tasks/{id} - should update task and return 200")
    void updateTask_Success() throws Exception {
        TaskRequestDTO updateRequest = TaskRequestDTO.builder()
                .title("Updated Task")
                .description("Updated details")
                .status(TaskStatus.COMPLETED)
                .dueDate(LocalDate.of(2027, 1, 10))
                .build();

        TaskResponseDTO updatedResponse = TaskResponseDTO.builder()
                .id(5L)
                .title("Updated Task")
                .description("Updated details")
                .status(TaskStatus.COMPLETED)
                .dueDate(LocalDate.of(2027, 1, 10))
                .build();

        when(taskService.updateTask(eq(5L), any(TaskRequestDTO.class))).thenReturn(updatedResponse);

        mockMvc.perform(put("/api/tasks/{id}", 5L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(5L))
                .andExpect(jsonPath("$.title").value("Updated Task"))
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.dueDate").value("2027-01-10"));

        verify(taskService, times(1)).updateTask(eq(5L), any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("POST /api/tasks - should return 400 when title and description exceed max length")
    void createTask_MaxLengthValidationFailure() throws Exception {
        TaskRequestDTO invalidRequest = TaskRequestDTO.builder()
                .title("a".repeat(101))
                .description("d".repeat(1001))
                .build();

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.title").value("Title must not exceed 100 characters"))
                .andExpect(jsonPath("$.fieldErrors.description").value("Description must not exceed 1000 characters"));

        verify(taskService, never()).createTask(any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("POST /api/tasks - should return 400 for malformed JSON syntax")
    void createTask_MalformedJson() throws Exception {
        String malformedJson = "{ \"title\": \"Unclosed JSON\" ";

        mockMvc.perform(post("/api/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(malformedJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Bad Request"))
                .andExpect(jsonPath("$.message").exists());

        verify(taskService, never()).createTask(any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("PUT /api/tasks/{id} - should return 404 when updating missing task")
    void updateTask_NotFound() throws Exception {
        TaskRequestDTO updateRequest = TaskRequestDTO.builder()
                .title("Updated Task")
                .status(TaskStatus.IN_PROGRESS)
                .build();

        when(taskService.updateTask(eq(999L), any(TaskRequestDTO.class)))
                .thenThrow(new TaskNotFoundException(999L));

        mockMvc.perform(put("/api/tasks/{id}", 999L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Task not found with id: 999"));

        verify(taskService, times(1)).updateTask(eq(999L), any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("PUT /api/tasks/{id} - should return 400 when update payload is invalid")
    void updateTask_ValidationFailure() throws Exception {
        TaskRequestDTO invalidRequest = TaskRequestDTO.builder()
                .title("")
                .build();

        mockMvc.perform(put("/api/tasks/{id}", 5L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.title").value("Title is required and cannot be blank"));

        verify(taskService, never()).updateTask(eq(5L), any(TaskRequestDTO.class));
    }

    @Test
    @DisplayName("DELETE /api/tasks/{id} - should delete task and return 204")
    void deleteTask_Success() throws Exception {
        doNothing().when(taskService).deleteTask(7L);

        mockMvc.perform(delete("/api/tasks/{id}", 7L))
                .andExpect(status().isNoContent());

        verify(taskService, times(1)).deleteTask(7L);
    }

    @Test
    @DisplayName("DELETE /api/tasks/{id} - should return 404 when deleting missing task")
    void deleteTask_NotFound() throws Exception {
        doThrow(new TaskNotFoundException(77L)).when(taskService).deleteTask(77L);

        mockMvc.perform(delete("/api/tasks/{id}", 77L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Task not found with id: 77"));

        verify(taskService, times(1)).deleteTask(77L);
    }

    @Test
    @DisplayName("OPTIONS /api/tasks - should allow CORS preflight from http://localhost:3000")
    void corsPreflight_AllowsLocalhost3000() throws Exception {
        mockMvc.perform(options("/api/tasks")
                        .header("Origin", "http://localhost:3000")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:3000"));
    }

    @Test
    @DisplayName("OPTIONS /api/tasks - should reject CORS preflight from untrusted origin")
    void corsPreflight_RejectsUntrustedOrigin() throws Exception {
        mockMvc.perform(options("/api/tasks")
                        .header("Origin", "https://untrusted.example")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Content-Type"))
                .andExpect(status().isForbidden());
    }
}
