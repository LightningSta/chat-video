import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { RoomCard } from '../components/RoomCard';
import { usePolling } from '../hooks/usePolling';
import type { Room } from '../types';

export function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const loadRooms = useCallback(async () => {
    try {
      const data = await api.listRooms();
      setRooms(data);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось загрузить комнаты');
    } finally {
      setIsLoading(false);
    }
  }, []);

  usePolling(loadRooms, 5000);

  const filteredRooms = rooms.filter((room) =>
    `${room.title} ${room.description ?? ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Совместный просмотр</p>
          <h1>Комнаты</h1>
          <p>Выберите комнату, подключитесь к видео и общайтесь с участниками в общем чате.</p>
        </div>
        <Link className="button button-primary" to="/rooms/new">
          Создать комнату
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          placeholder="Поиск по названию или описанию"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{filteredRooms.length} найдено</span>
      </div>

      {isLoading && <div className="page-state">Загрузка комнат...</div>}
      {error && <div className="page-state page-state-error">{error}</div>}

      {!isLoading && !error && filteredRooms.length === 0 && (
        <div className="empty-card">
          <h2>Комнаты не найдены</h2>
          <p>Создайте первую комнату и добавьте ссылку на видеофайл.</p>
          <Link className="button button-primary" to="/rooms/new">
            Создать комнату
          </Link>
        </div>
      )}

      <div className="rooms-grid">
        {filteredRooms.map((room) => (
          <RoomCard key={room.id} room={room} />
        ))}
      </div>
    </section>
  );
}
