import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth/AuthContext';
import { ChatPanel } from '../components/ChatPanel';
import { VideoPlayer } from '../components/VideoPlayer';
import { usePolling } from '../hooks/usePolling';
import type { Message, PlaybackState, PlaybackStatus, Room } from '../types';

export function RoomPage() {
  const { id } = useParams();
  const roomId = Number(id);
  const { user } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [playback, setPlayback] = useState<PlaybackState | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const loadRoom = useCallback(async () => {
    try {
      const data = await api.getRoom(roomId);
      setRoom(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить комнату');
    } finally {
      setIsLoading(false);
    }
  }, [roomId]);

  const loadMessages = useCallback(async () => {
    if (!roomId) return;
    const data = await api.listMessages(roomId);
    setMessages(data);
  }, [roomId]);

  const loadPlayback = useCallback(async () => {
    if (!roomId) return;
    const data = await api.getPlayback(roomId);
    setPlayback(data);
  }, [roomId]);

  useEffect(() => {
    void loadRoom();
    void api.joinRoom(roomId).catch(() => undefined);
  }, [loadRoom, roomId]);

  usePolling(loadMessages, 2500, Boolean(roomId));
  usePolling(loadPlayback, 2000, Boolean(roomId));

  const handleSend = async (text: string) => {
    setIsSending(true);
    try {
      const newMessage = await api.sendMessage(roomId, { text });
      setMessages((current) => [...current, newMessage]);
    } finally {
      setIsSending(false);
    }
  };

  const handlePlaybackChange = async (status: PlaybackStatus, currentTime: number) => {
    const updated = await api.updatePlayback(roomId, { status, currentTime });
    setPlayback(updated);
  };

  if (!Number.isFinite(roomId)) {
    return <div className="page-state page-state-error">Некорректный идентификатор комнаты</div>;
  }

  if (isLoading) {
    return <div className="page-state">Загрузка комнаты...</div>;
  }

  if (error || !room) {
    return (
      <div className="empty-card">
        <h1>Комната недоступна</h1>
        <p>{error || 'Комната не найдена'}</p>
        <Link className="button button-primary" to="/rooms">
          Вернуться к списку
        </Link>
      </div>
    );
  }

  return (
    <section className="room-page">
      <div className="room-titlebar">
        <div>
          <Link className="back-link" to="/rooms">
            ← Все комнаты
          </Link>
          <h1>{room.title}</h1>
          <p>{room.description || 'Описание комнаты не указано'}</p>
        </div>
        <div className="room-info-card">
          <span>Участников: {room.participantsCount}</span>
          <span>Владелец: {room.owner.displayName}</span>
        </div>
      </div>

      <div className="room-workspace">
        <VideoPlayer
          videoUrl={room.videoUrl}
          playback={playback}
          currentUser={user}
          onPlaybackChange={handlePlaybackChange}
        />
        <ChatPanel messages={messages} isSending={isSending} onSend={handleSend} />
      </div>
    </section>
  );
}
