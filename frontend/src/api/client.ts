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
import { request } from './http';

export const restApi: ApiClient = {
  login(data: LoginRequest) {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  register(data: RegisterRequest) {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  me() {
    return request<User>('/users/me');
  },

  listRooms() {
    return request<Room[]>('/rooms');
  },

  createRoom(data: CreateRoomRequest) {
    return request<Room>('/rooms', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  getRoom(roomId: number) {
    return request<Room>(`/rooms/${roomId}`);
  },

  joinRoom(roomId: number) {
    return request<Room>(`/rooms/${roomId}/join`, {
      method: 'POST'
    });
  },

  listMessages(roomId: number) {
    return request<Message[]>(`/rooms/${roomId}/messages`);
  },

  sendMessage(roomId: number, data: SendMessageRequest) {
    return request<Message>(`/rooms/${roomId}/messages`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  getPlayback(roomId: number) {
    return request<PlaybackState>(`/rooms/${roomId}/playback`);
  },

  updatePlayback(roomId: number, data: UpdatePlaybackRequest) {
    return request<PlaybackState>(`/rooms/${roomId}/playback`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }
};
