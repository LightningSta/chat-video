package ru.mirea.watchroom.dto;

public record AuthResponse(
    String token,
    UserDto user
) {
}
