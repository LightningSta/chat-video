package ru.mirea.watchroom.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.mirea.watchroom.dto.MessageDto;
import ru.mirea.watchroom.dto.SendMessageRequest;
import ru.mirea.watchroom.entity.MessageEntity;
import ru.mirea.watchroom.entity.RoomEntity;
import ru.mirea.watchroom.entity.UserEntity;
import ru.mirea.watchroom.repository.MessageRepository;

@Service
public class MessageService {

    private final MessageRepository messageRepository;
    private final RoomService roomService;
    private final AuthService authService;
    private final DtoMapper mapper;

    public MessageService(MessageRepository messageRepository,
                          RoomService roomService,
                          AuthService authService,
                          DtoMapper mapper) {
        this.messageRepository = messageRepository;
        this.roomService = roomService;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<MessageDto> listMessages(Long roomId) {
        roomService.getRoom(roomId);
        return messageRepository.findByRoomIdOrderByCreatedAtAsc(roomId)
            .stream()
            .map(mapper::toMessageDto)
            .toList();
    }

    @Transactional
    public MessageDto sendMessage(Long roomId, SendMessageRequest request, Long currentUserId) {
        RoomEntity room = roomService.getRoom(roomId);
        UserEntity user = authService.getUserById(currentUserId);
        roomService.addParticipantIfMissing(room, user);

        MessageEntity message = new MessageEntity();
        message.setRoom(room);
        message.setAuthor(user);
        message.setText(request.text().trim());
        return mapper.toMessageDto(messageRepository.save(message));
    }
}
