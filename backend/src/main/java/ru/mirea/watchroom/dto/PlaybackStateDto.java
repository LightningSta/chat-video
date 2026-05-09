package ru.mirea.watchroom.dto;

import java.time.Instant;
import ru.mirea.watchroom.entity.PlaybackStatus;

public record PlaybackStateDto(
    Long roomId,
    PlaybackStatus status,
    Double currentTime,
    Instant updatedAt,
    UserDto updatedBy
) {
}
