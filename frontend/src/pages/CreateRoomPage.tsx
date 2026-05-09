import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export function CreateRoomPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const room = await api.createRoom({
        title,
        description,
        videoUrl
      });
      navigate(`/rooms/${room.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось создать комнату');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-section narrow-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Новая комната</p>
          <h1>Создание комнаты просмотра</h1>
          <p>Укажите название и прямую ссылку на видеофайл, доступный браузеру.</p>
        </div>
      </div>

      <form className="form card-form" onSubmit={handleSubmit}>
        <label>
          Название комнаты
          <input
            type="text"
            value={title}
            placeholder="Например: Разбор видеоматериала"
            required
            minLength={3}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>

        <label>
          Описание
          <textarea
            value={description}
            rows={4}
            placeholder="Кратко опишите назначение комнаты"
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <label>
          URL видео
          <input
            type="url"
            value={videoUrl}
            placeholder="https://example.com/video.mp4"
            required
            onChange={(event) => setVideoUrl(event.target.value)}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button className="button button-secondary" type="button" onClick={() => navigate(-1)}>
            Назад
          </button>
          <button className="button button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Создание...' : 'Создать комнату'}
          </button>
        </div>
      </form>
    </section>
  );
}
