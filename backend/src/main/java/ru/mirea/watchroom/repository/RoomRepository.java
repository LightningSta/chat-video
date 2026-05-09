package ru.mirea.watchroom.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.mirea.watchroom.entity.RoomEntity;

public interface RoomRepository extends JpaRepository<RoomEntity, Long> {
    List<RoomEntity> findAllByOrderByCreatedAtDesc();
}
