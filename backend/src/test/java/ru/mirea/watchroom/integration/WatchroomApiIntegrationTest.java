package ru.mirea.watchroom.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WatchroomApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void registerCreateRoomSendMessageAndUpdatePlayback() throws Exception {
        String token = registerAndGetToken("api-" + UUID.randomUUID() + "@mail.ru");

        Long roomId = createRoom(token);

        mockMvc.perform(post("/api/rooms/{roomId}/messages", roomId)
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("text", "Привет, совместный просмотр работает"))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.roomId").value(roomId))
            .andExpect(jsonPath("$.text").value("Привет, совместный просмотр работает"));

        mockMvc.perform(get("/api/rooms/{roomId}/messages", roomId)
                .header("Authorization", bearer(token)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].text").value("Привет, совместный просмотр работает"));

        mockMvc.perform(put("/api/rooms/{roomId}/playback", roomId)
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of("status", "PLAYING", "currentTime", 42.5))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.roomId").value(roomId))
            .andExpect(jsonPath("$.status").value("PLAYING"))
            .andExpect(jsonPath("$.currentTime").value(42.5));
    }

    @Test
    void protectedEndpointsRequireAuthentication() throws Exception {
        mockMvc.perform(get("/api/users/me"))
            .andExpect(status().is4xxClientError());
    }

    @Test
    void validationErrorsAreReturnedForInvalidRoomPayload() throws Exception {
        String token = registerAndGetToken("validation-" + UUID.randomUUID() + "@mail.ru");

        mockMvc.perform(post("/api/rooms")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "title", " ",
                    "description", "Некорректная комната",
                    "videoUrl", "not-a-url"
                ))))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.validationErrors.title").exists())
            .andExpect(jsonPath("$.validationErrors.videoUrl").exists());
    }

    @Test
    void duplicateEmailRegistrationReturnsConflict() throws Exception {
        String email = "duplicate-" + UUID.randomUUID() + "@mail.ru";
        registerAndGetToken(email);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "displayName", "Повторный пользователь",
                    "email", email,
                    "password", "12345678"
                ))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.message").value("Пользователь с таким email уже зарегистрирован"));
    }

    private String registerAndGetToken(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "displayName", "Тестовый пользователь",
                    "email", email,
                    "password", "12345678"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn();

        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        return body.get("token").asText();
    }

    private Long createRoom(String token) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/rooms")
                .header("Authorization", bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(json(Map.of(
                    "title", "Комната интеграционного теста",
                    "description", "Проверка полного сценария backend API",
                    "videoUrl", "https://example.com/video.mp4"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Комната интеграционного теста"))
            .andReturn();

        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        Long roomId = body.get("id").asLong();
        assertThat(roomId).isPositive();
        return roomId;
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    private String bearer(String token) {
        return "Bearer " + token;
    }
}
