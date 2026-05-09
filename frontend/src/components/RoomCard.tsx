import { Link } from 'react-router-dom';
import type { Room } from '../types';

type RoomCardProps = {
  room: Room;
};

export function RoomCard({ room }: RoomCardProps) {
  return (
    <article className="room-card">
      <div className="room-card-header">
        <h3>{room.title}</h3>
        <span className="badge">{room.participantsCount} уч.</span>
      </div>
      <p>{room.description || 'Описание не указано'}</p>
      <div className="room-meta">
        <span>Создатель: {room.owner.displayName}</span>
        <span>{new Date(room.createdAt).toLocaleDateString('ru-RU')}</span>
      </div>
      <Link className="button button-primary" to={`/rooms/${room.id}`}>
        Открыть комнату
      </Link>
    </article>
  );
}
