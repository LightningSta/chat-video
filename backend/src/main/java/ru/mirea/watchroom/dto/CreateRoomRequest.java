package ru.mirea.watchroom.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.hibernate.validator.constraints.URL;

public record CreateRoomRequest(
    @NotBlank(message = "Название комнаты обязательно")
    @Size(max = 160, message = "Название должно быть не длиннее 160 символов")
    String title,

    @Size(max = 1000, message = "Описание должно быть не длиннее 1000 символов")
    String description,

    @NotBlank(message = "URL видео обязателен")
    @URL(message = "Некорректная ссылка на видео")
    @Size(max = 2048, message = "URL видео должен быть не длиннее 2048 символов")
    String videoUrl
) {
}
