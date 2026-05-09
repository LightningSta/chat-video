# WatchRoom Fullstack

Единый проект для запуска сервиса совместного просмотра видео с чатом.

## Состав

- `frontend` — React + TypeScript + Vite + NGINX;
- `backend` — Java 17 + Spring Boot + Gradle;
- `postgres` — PostgreSQL 16.

## Запуск приложения

```bash
cp .env.example .env
docker compose up --build
```

После запуска:

- frontend: http://localhost:3000
- backend API: http://localhost:8080/api
- PostgreSQL: localhost:5433

Тестовый пользователь создается backend-ом автоматически:

- email: `user@mail.ru`
- пароль: `12345678`

## Запуск тестов backend

В проект добавлены интеграционные и фаззинг-тесты.

Через Docker Compose:

```bash
docker compose --profile test run --rm backend-test
```

Локально при установленном Gradle:

```bash
cd backend
gradle clean test
```

Что проверяется:

- интеграционный сценарий регистрации, создания комнаты, отправки сообщения и обновления состояния видео;
- защита endpoints без JWT;
- ошибки валидации REST-запросов;
- повторная регистрация с тем же email;
- фаззинг входных данных для сообщений, email, URL видео и отрицательного времени воспроизведения.
