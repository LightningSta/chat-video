package ru.mirea.watchroom.dto;

import java.time.Instant;

public record RoomDto(
    Long id,
    String title,
    String description,
    String videoUrl,
    UserDto owner,
    Long participantsCount,
    Instant createdAt,
    Instant updatedAt
) {
}
