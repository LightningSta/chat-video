# Контракт API для Spring Boot backend

Фронтенд рассчитан на REST API с базовым адресом из переменной `VITE_API_URL`.
По умолчанию ожидается `http://localhost:8080/api`.

## Авторизация

### POST `/auth/register`

Запрос:

```json
{
  "displayName": "Назар Федоров",
  "email": "user@mail.ru",
  "password": "12345678"
}
```

Ответ:

```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "email": "user@mail.ru",
    "displayName": "Назар Федоров",
    "createdAt": "2026-05-04T10:00:00Z"
  }
}
```

### POST `/auth/login`

Запрос:

```json
{
  "email": "user@mail.ru",
  "password": "12345678"
}
```

Ответ аналогичен регистрации.

### GET `/users/me`

Заголовок: `Authorization: Bearer <token>`

Ответ:

```json
{
  "id": 1,
  "email": "user@mail.ru",
  "displayName": "Назар Федоров",
  "createdAt": "2026-05-04T10:00:00Z"
}
```

## Комнаты совместного просмотра

### GET `/rooms`

Ответ:

```json
[
  {
    "id": 1,
    "title": "Обсуждение учебного проекта",
    "description": "Комната для демонстрации синхронного просмотра и общения.",
    "videoUrl": "https://example.com/video.mp4",
    "owner": {
      "id": 1,
      "email": "user@mail.ru",
      "displayName": "Назар Федоров"
    },
    "participantsCount": 3,
    "createdAt": "2026-05-04T10:00:00Z"
  }
]
```

### POST `/rooms`

Запрос:

```json
{
  "title": "Разбор видеоматериала",
  "description": "Учебная комната",
  "videoUrl": "https://example.com/video.mp4"
}
```

Ответ: объект комнаты.

### GET `/rooms/{roomId}`

Ответ: объект комнаты.

### POST `/rooms/{roomId}/join`

Ответ: объект комнаты с обновленным количеством участников.

## Чат

### GET `/rooms/{roomId}/messages`

Ответ:

```json
[
  {
    "id": 1,
    "roomId": 1,
    "author": {
      "id": 1,
      "email": "user@mail.ru",
      "displayName": "Назар Федоров"
    },
    "text": "Начинаем просмотр",
    "createdAt": "2026-05-04T10:10:00Z"
  }
]
```

### POST `/rooms/{roomId}/messages`

Запрос:

```json
{
  "text": "Сообщение в чат"
}
```

Ответ: созданное сообщение.

## Синхронизация видео

### GET `/rooms/{roomId}/playback`

Ответ:

```json
{
  "roomId": 1,
  "status": "PAUSED",
  "currentTime": 42.7,
  "updatedAt": "2026-05-04T10:12:00Z",
  "updatedBy": {
    "id": 1,
    "email": "user@mail.ru",
    "displayName": "Назар Федоров"
  }
}
```

### PUT `/rooms/{roomId}/playback`

Запрос:

```json
{
  "status": "PLAYING",
  "currentTime": 45.2
}
```

Ответ: обновленное состояние воспроизведения.

## Примечания для backend

- Для всех методов, кроме `/auth/login` и `/auth/register`, нужен заголовок `Authorization: Bearer <token>`.
- Поле `status` принимает значения `PLAYING` или `PAUSED`.
- В текущем фронтенде чат и состояние видео обновляются polling-запросами. При необходимости их можно заменить на WebSocket/STOMP без изменения страниц.
- Для корректной работы видео `videoUrl` должен быть прямой ссылкой на файл или поток, который браузер может воспроизвести, и сервер видео должен разрешать CORS.
