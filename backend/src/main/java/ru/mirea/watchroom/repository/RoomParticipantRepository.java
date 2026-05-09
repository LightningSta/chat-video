package ru.mirea.watchroom.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import ru.mirea.watchroom.entity.RoomParticipantEntity;

public interface RoomParticipantRepository extends JpaRepository<RoomParticipantEntity, Long> {
    long countByRoomId(Long roomId);

    boolean existsByRoomIdAndUserId(Long roomId, Long userId);
}
