package ru.mirea.watchroom.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.mirea.watchroom.entity.PlaybackStateEntity;

public interface PlaybackStateRepository extends JpaRepository<PlaybackStateEntity, Long> {
}
