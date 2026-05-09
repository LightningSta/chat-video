package ru.mirea.watchroom.security;

public record AppUserPrincipal(
    Long id,
    String email,
    String displayName
) {
}
