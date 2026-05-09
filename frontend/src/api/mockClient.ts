import type {
  ApiClient,
  AuthResponse,
  CreateRoomRequest,
  LoginRequest,
  Message,
  PlaybackState,
  RegisterRequest,
  Room,
  SendMessageRequest,
  UpdatePlaybackRequest,
  User
} from '../types';
import { getStoredUser, getToken, setStoredUser, setToken } from './http';

type MockDb = {
  users: Array<User & { password: string }>;
  rooms: Room[];
  messages: Message[];
  playback: PlaybackState[];
};

const MOCK_DB_KEY = 'watchroom_mock_db';

const demoUser: User & { password: string } = {
  id: 1,
  email: 'demo@mail.ru',
  displayName: 'Демо пользователь',
  password: '12345678',
  createdAt: new Date().toISOString()
};

const defaultDb: MockDb = {
  users: [demoUser],
  rooms: [
    {
      id: 1,
      title: 'Обсуждение учебного проекта',
      description: 'Комната для демонстрации синхронного просмотра и общения в чате.',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      owner: demoUser,
      participantsCount: 3,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString()
    },
    {
      id: 2,
      title: 'Лекция по Spring Boot',
      description: 'Просмотр учебного видеоматериала с возможностью задавать вопросы.',
      videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      owner: demoUser,
      participantsCount: 1,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
    }
  ],
  messages: [
    {
      id: 1,
      roomId: 1,
      author: demoUser,
      text: 'Комната создана, можно начинать просмотр.',
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString()
    },
    {
      id: 2,
      roomId: 1,
      author: demoUser,
      text: 'Проверяем синхронизацию воспроизведения.',
      createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString()
    }
  ],
  playback: [
    {
      roomId: 1,
      status: 'PAUSED',
      currentTime: 0,
      updatedAt: new Date().toISOString(),
      updatedBy: demoUser
    },
    {
      roomId: 2,
      status: 'PAUSED',
      currentTime: 0,
      updatedAt: new Date().toISOString(),
      updatedBy: demoUser
    }
  ]
};

function sleep(ms = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readDb(): MockDb {
  const raw = localStorage.getItem(MOCK_DB_KEY);
  if (!raw) {
    localStorage.setItem(MOCK_DB_KEY, JSON.stringify(defaultDb));
    return structuredClone(defaultDb);
  }

  return JSON.parse(raw) as MockDb;
}

function writeDb(db: MockDb): void {
  localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
}

function requireUser(): User {
  const user = getStoredUser<User>();
  const token = getToken();

  if (!user || !token) {
    throw new Error('Необходимо выполнить вход');
  }

  return user;
}

function nextId<T extends { id: number }>(items: T[]): number {
  return items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;
}

export const mockApi: ApiClient = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    await sleep();
    const db = readDb();
    const user = db.users.find((item) => item.email === data.email && item.password === data.password);

    if (!user) {
      throw new Error('Неверная почта или пароль');
    }

    const safeUser: User = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt
    };
    const token = `mock-token-${user.id}-${Date.now()}`;
    setToken(token);
    setStoredUser(safeUser);

    return { token, user: safeUser };
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    await sleep();
    const db = readDb();
    const existing = db.users.some((item) => item.email === data.email);

    if (existing) {
      throw new Error('Пользователь с такой почтой уже зарегистрирован');
    }

    const user = {
      id: nextId(db.users),
      email: data.email,
      displayName: data.displayName,
      password: data.password,
      createdAt: new Date().toISOString()
    };

    db.users.push(user);
    writeDb(db);

    const safeUser: User = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt
    };
    const token = `mock-token-${user.id}-${Date.now()}`;
    setToken(token);
    setStoredUser(safeUser);

    return { token, user: safeUser };
  },

  async me(): Promise<User> {
    await sleep(120);
    return requireUser();
  },

  async listRooms(): Promise<Room[]> {
    await sleep();
    requireUser();
    return readDb().rooms.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  },

  async createRoom(data: CreateRoomRequest): Promise<Room> {
    await sleep();
    const user = requireUser();
    const db = readDb();
    const room: Room = {
      id: nextId(db.rooms),
      title: data.title,
      description: data.description,
      videoUrl: data.videoUrl,
      owner: user,
      participantsCount: 1,
      createdAt: new Date().toISOString()
    };

    db.rooms.push(room);
    db.playback.push({
      roomId: room.id,
      status: 'PAUSED',
      currentTime: 0,
      updatedAt: new Date().toISOString(),
      updatedBy: user
    });
    writeDb(db);

    return room;
  },

  async getRoom(roomId: number): Promise<Room> {
    await sleep(150);
    requireUser();
    const room = readDb().rooms.find((item) => item.id === roomId);

    if (!room) {
      throw new Error('Комната не найдена');
    }

    return room;
  },

  async joinRoom(roomId: number): Promise<Room> {
    await sleep(150);
    requireUser();
    const db = readDb();
    const room = db.rooms.find((item) => item.id === roomId);

    if (!room) {
      throw new Error('Комната не найдена');
    }

    room.participantsCount += 1;
    room.updatedAt = new Date().toISOString();
    writeDb(db);

    return room;
  },

  async listMessages(roomId: number): Promise<Message[]> {
    await sleep(150);
    requireUser();
    return readDb()
      .messages.filter((message) => message.roomId === roomId)
      .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  },

  async sendMessage(roomId: number, data: SendMessageRequest): Promise<Message> {
    await sleep(150);
    const user = requireUser();
    const db = readDb();
    const room = db.rooms.find((item) => item.id === roomId);

    if (!room) {
      throw new Error('Комната не найдена');
    }

    const message: Message = {
      id: nextId(db.messages),
      roomId,
      author: user,
      text: data.text,
      createdAt: new Date().toISOString()
    };

    db.messages.push(message);
    writeDb(db);

    return message;
  },

  async getPlayback(roomId: number): Promise<PlaybackState> {
    await sleep(120);
    requireUser();
    const playback = readDb().playback.find((item) => item.roomId === roomId);

    if (!playback) {
      throw new Error('Состояние воспроизведения не найдено');
    }

    return playback;
  },

  async updatePlayback(roomId: number, data: UpdatePlaybackRequest): Promise<PlaybackState> {
    await sleep(120);
    const user = requireUser();
    const db = readDb();
    const playback = db.playback.find((item) => item.roomId === roomId);

    if (!playback) {
      throw new Error('Состояние воспроизведения не найдено');
    }

    playback.status = data.status;
    playback.currentTime = Number(data.currentTime.toFixed(2));
    playback.updatedAt = new Date().toISOString();
    playback.updatedBy = user;
    writeDb(db);

    return playback;
  }
};
