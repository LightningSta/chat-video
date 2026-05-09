package ru.mirea.watchroom.service;

import org.springframework.stereotype.Component;
import ru.mirea.watchroom.dto.MessageDto;
import ru.mirea.watchroom.dto.PlaybackStateDto;
import ru.mirea.watchroom.dto.RoomDto;
import ru.mirea.watchroom.dto.UserDto;
import ru.mirea.watchroom.entity.MessageEntity;
import ru.mirea.watchroom.entity.PlaybackStateEntity;
import ru.mirea.watchroom.entity.RoomEntity;
import ru.mirea.watchroom.entity.UserEntity;
import ru.mirea.watchroom.repository.RoomParticipantRepository;

@Component
public class DtoMapper {

    private final RoomParticipantRepository participantRepository;

    public DtoMapper(RoomParticipantRepository participantRepository) {
        this.participantRepository = participantRepository;
    }

    public UserDto toUserDto(UserEntity user) {
        if (user == null) {
            return null;
        }
        return new UserDto(
            user.getId(),
            user.getEmail(),
            user.getDisplayName(),
            user.getCreatedAt()
        );
    }

    public RoomDto toRoomDto(RoomEntity room) {
        return new RoomDto(
            room.getId(),
            room.getTitle(),
            room.getDescription(),
            room.getVideoUrl(),
            toUserDto(room.getOwner()),
            participantRepository.countByRoomId(room.getId()),
            room.getCreatedAt(),
            room.getUpdatedAt()
        );
    }

    public MessageDto toMessageDto(MessageEntity message) {
        return new MessageDto(
            message.getId(),
            message.getRoom().getId(),
            toUserDto(message.getAuthor()),
            message.getText(),
            message.getCreatedAt()
        );
    }

    public PlaybackStateDto toPlaybackStateDto(PlaybackStateEntity state) {
        return new PlaybackStateDto(
            state.getRoomId(),
            state.getStatus(),
            state.getCurrentTime(),
            state.getUpdatedAt(),
            toUserDto(state.getUpdatedBy())
        );
    }
}
