import { useEffect, useRef, useState } from 'react';
import type { PlaybackState, PlaybackStatus, User } from '../types';

type VideoPlayerProps = {
  videoUrl: string;
  playback: PlaybackState | null;
  currentUser: User | null;
  onPlaybackChange: (status: PlaybackStatus, currentTime: number) => Promise<void>;
};

export function VideoPlayer({ videoUrl, playback, currentUser, onPlaybackChange }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const applyingRemoteState = useRef(false);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playback) return;

    const isRemoteUpdate = playback.updatedBy?.id !== currentUser?.id;
    const timeDelta = Math.abs(video.currentTime - playback.currentTime);
    const shouldApplyTime = timeDelta > 1.5;
    const shouldApplyStatus = playback.status === 'PLAYING' ? video.paused : !video.paused;

    if (!isRemoteUpdate || (!shouldApplyTime && !shouldApplyStatus)) return;

    applyingRemoteState.current = true;

    if (shouldApplyTime) {
      video.currentTime = playback.currentTime;
    }

    const operation = playback.status === 'PLAYING' ? video.play() : Promise.resolve(video.pause());

    operation.finally(() => {
      window.setTimeout(() => {
        applyingRemoteState.current = false;
      }, 150);
    });
  }, [currentUser?.id, playback]);

  const publishState = async (status: PlaybackStatus) => {
    const video = videoRef.current;
    if (!video || applyingRemoteState.current) return;

    setIsUpdating(true);
    try {
      await onPlaybackChange(status, video.currentTime);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleManualSync = async () => {
    const video = videoRef.current;
    if (!video) return;
    await publishState(video.paused ? 'PAUSED' : 'PLAYING');
  };

  return (
    <section className="video-panel">
      <div className="video-frame">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          playsInline
          onPlay={() => void publishState('PLAYING')}
          onPause={() => void publishState('PAUSED')}
          onSeeked={() => void publishState(videoRef.current?.paused ? 'PAUSED' : 'PLAYING')}
        >
          Ваш браузер не поддерживает HTML5-видео.
        </video>
      </div>

      <div className="sync-bar">
        <div>
          <strong>Состояние:</strong>{' '}
          {playback?.status === 'PLAYING' ? 'воспроизводится' : 'пауза'}
        </div>
        <div>
          <strong>Время:</strong> {Math.round(playback?.currentTime ?? 0)} сек.
        </div>
        <button className="button button-secondary" type="button" disabled={isUpdating} onClick={handleManualSync}>
          Синхронизировать
        </button>
      </div>
    </section>
  );
}
