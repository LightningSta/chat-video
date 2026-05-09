package ru.mirea.watchroom.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import ru.mirea.watchroom.entity.PlaybackStatus;

public record UpdatePlaybackRequest(
    @NotNull(message = "Статус воспроизведения обязателен")
    PlaybackStatus status,

    @NotNull(message = "Текущее время воспроизведения обязательно")
    @DecimalMin(value = "0.0", message = "Текущее время не может быть отрицательным")
    Double currentTime
) {
}
