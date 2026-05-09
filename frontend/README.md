# WatchRoom Frontend

Фронтенд для курсового проекта «Сервис для совместного просмотра видео с чатом».
Проект сделан на React + TypeScript + Vite и рассчитан на backend на Java Spring Boot.

## Что реализовано

- регистрация и авторизация пользователей;
- хранение JWT-токена в `localStorage`;
- защищенные маршруты;
- список комнат совместного просмотра;
- создание комнаты с названием, описанием и ссылкой на видео;
- страница комнаты с HTML5-видеоплеером;
- синхронизация состояния видео через REST API;
- чат комнаты с отправкой и периодическим обновлением сообщений;
- страница профиля пользователя;
- демо-режим без backend.

## Структура проекта

```text
src/
  api/            HTTP-клиент и mock-клиент
  auth/           контекст авторизации
  components/     переиспользуемые компоненты интерфейса
  hooks/          вспомогательные React hooks
  pages/          страницы приложения
  styles/         глобальные стили
  types.ts        типы данных фронтенда
```

## Быстрый запуск

```bash
npm install
cp .env.example .env
npm run dev
```

После запуска приложение будет доступно по адресу `http://localhost:5173`.

По умолчанию в `.env.example` включен демо-режим:

```env
VITE_USE_MOCKS=true
```

В демо-режиме можно войти под учетной записью:

```text
email: demo@mail.ru
password: 12345678
```

## Подключение к Spring Boot

В файле `.env` укажите адрес backend и отключите mock-режим:

```env
VITE_API_URL=http://localhost:8080/api
VITE_USE_MOCKS=false
```

Контракт ожидаемых endpoints описан в файле `docs/api-contract.md`.

## Сборка

```bash
npm run build
```

Готовые файлы появятся в папке `dist`.

## Запуск через Docker

```bash
docker build -t watchroom-frontend .
docker run --rm -p 3000:80 watchroom-frontend
```

После запуска контейнера фронтенд будет доступен по адресу `http://localhost:3000`.
