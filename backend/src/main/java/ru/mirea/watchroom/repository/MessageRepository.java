package ru.mirea.watchroom.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import ru.mirea.watchroom.entity.MessageEntity;

public interface MessageRepository extends JpaRepository<MessageEntity, Long> {
    List<MessageEntity> findByRoomIdOrderByCreatedAtAsc(Long roomId);
}
