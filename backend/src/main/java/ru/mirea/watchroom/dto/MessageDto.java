package ru.mirea.watchroom.dto;

import java.time.Instant;

public record MessageDto(
    Long id,
    Long roomId,
    UserDto author,
    String text,
    Instant createdAt
) {
}
