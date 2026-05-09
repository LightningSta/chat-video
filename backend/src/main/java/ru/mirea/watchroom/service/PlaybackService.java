package ru.mirea.watchroom.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.mirea.watchroom.dto.PlaybackStateDto;
import ru.mirea.watchroom.dto.UpdatePlaybackRequest;
import ru.mirea.watchroom.entity.PlaybackStateEntity;
import ru.mirea.watchroom.entity.RoomEntity;
import ru.mirea.watchroom.entity.UserEntity;
import ru.mirea.watchroom.repository.PlaybackStateRepository;

@Service
public class PlaybackService {

    private final PlaybackStateRepository playbackStateRepository;
    private final RoomService roomService;
    private final AuthService authService;
    private final DtoMapper mapper;

    public PlaybackService(PlaybackStateRepository playbackStateRepository,
                           RoomService roomService,
                           AuthService authService,
                           DtoMapper mapper) {
        this.playbackStateRepository = playbackStateRepository;
        this.roomService = roomService;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional
    public PlaybackStateDto getPlayback(Long roomId) {
        PlaybackStateEntity state = getOrCreateState(roomId, null);
        return mapper.toPlaybackStateDto(state);
    }

    @Transactional
    public PlaybackStateDto updatePlayback(Long roomId, UpdatePlaybackRequest request, Long currentUserId) {
        UserEntity user = authService.getUserById(currentUserId);
        PlaybackStateEntity state = getOrCreateState(roomId, user);
        roomService.addParticipantIfMissing(state.getRoom(), user);

        state.setStatus(request.status());
        state.setCurrentTime(request.currentTime());
        state.setUpdatedBy(user);

        return mapper.toPlaybackStateDto(playbackStateRepository.save(state));
    }

    private PlaybackStateEntity getOrCreateState(Long roomId, UserEntity updatedBy) {
        return playbackStateRepository.findById(roomId).orElseGet(() -> {
            RoomEntity room = roomService.getRoom(roomId);
            PlaybackStateEntity state = new PlaybackStateEntity();
            state.setRoom(room);
            state.setUpdatedBy(updatedBy != null ? updatedBy : room.getOwner());
            return playbackStateRepository.save(state);
        });
    }
}
