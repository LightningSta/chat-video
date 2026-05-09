# API backend для сервиса совместного просмотра видео

Базовый адрес: `http://localhost:8080/api`.
Все методы, кроме регистрации и входа, требуют заголовок `Authorization: Bearer <token>`.

## Авторизация

### POST `/auth/register`

```json
{
  "displayName": "Назар Федоров",
  "email": "user@mail.ru",
  "password": "12345678"
}
```

### POST `/auth/login`

```json
{
  "email": "user@mail.ru",
  "password": "12345678"
}
```

Ответ для регистрации и входа:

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

### GET `/users/me`

Возвращает текущего пользователя.

## Комнаты

### GET `/rooms`

Возвращает список комнат.

### POST `/rooms`

```json
{
  "title": "Разбор видеоматериала",
  "description": "Учебная комната",
  "videoUrl": "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
}
```

### GET `/rooms/{roomId}`

Возвращает комнату по идентификатору.

### POST `/rooms/{roomId}/join`

Добавляет текущего пользователя в комнату.

## Чат

### GET `/rooms/{roomId}/messages`

Возвращает сообщения комнаты.

### POST `/rooms/{roomId}/messages`

```json
{
  "text": "Сообщение в чат"
}
```

## Синхронизация видео

### GET `/rooms/{roomId}/playback`

Возвращает текущее состояние просмотра.

### PUT `/rooms/{roomId}/playback`

```json
{
  "status": "PLAYING",
  "currentTime": 45.2
}
```

`status` принимает значения `PLAYING` и `PAUSED`.
