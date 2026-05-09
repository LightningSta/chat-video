export type User = {
  id: number;
  email: string;
  displayName: string;
  createdAt?: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RegisterRequest = LoginRequest & {
  displayName: string;
};

export type Room = {
  id: number;
  title: string;
  description?: string;
  videoUrl: string;
  owner: User;
  participantsCount: number;
  createdAt: string;
  updatedAt?: string;
};

export type CreateRoomRequest = {
  title: string;
  description?: string;
  videoUrl: string;
};

export type Message = {
  id: number;
  roomId: number;
  author: User;
  text: string;
  createdAt: string;
};

export type PlaybackStatus = 'PLAYING' | 'PAUSED';

export type PlaybackState = {
  roomId: number;
  status: PlaybackStatus;
  currentTime: number;
  updatedAt: string;
  updatedBy?: User;
};

export type SendMessageRequest = {
  text: string;
};

export type UpdatePlaybackRequest = {
  status: PlaybackStatus;
  currentTime: number;
};

export type ApiClient = {
  login: (data: LoginRequest) => Promise<AuthResponse>;
  register: (data: RegisterRequest) => Promise<AuthResponse>;
  me: () => Promise<User>;
  listRooms: () => Promise<Room[]>;
  createRoom: (data: CreateRoomRequest) => Promise<Room>;
  getRoom: (roomId: number) => Promise<Room>;
  joinRoom: (roomId: number) => Promise<Room>;
  listMessages: (roomId: number) => Promise<Message[]>;
  sendMessage: (roomId: number, data: SendMessageRequest) => Promise<Message>;
  getPlayback: (roomId: number) => Promise<PlaybackState>;
  updatePlayback: (roomId: number, data: UpdatePlaybackRequest) => Promise<PlaybackState>;
};

export type ApiErrorPayload = {
  message?: string;
  error?: string;
  status?: number;
};
