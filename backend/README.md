# WatchRoom Backend

Backend сервиса совместного просмотра видео с чатом.

## Стек

- Java 17
- Spring Boot 3
- Gradle
- Spring Security + JWT
- Spring Data JPA
- H2 для локального запуска
- PostgreSQL для Docker Compose

## Локальный запуск

```bash
gradle bootRun
```

API будет доступен по адресу `http://localhost:8080/api`.

## Тесты

```bash
gradle clean test
```

Добавлены:

- `WatchroomApiIntegrationTest` — интеграционные тесты REST API через MockMvc;
- `RequestValidationFuzzingTest` — фаззинг-тесты входных DTO через jqwik и Jakarta Validation.
