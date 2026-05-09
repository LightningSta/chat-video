package ru.mirea.watchroom.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.mirea.watchroom.dto.CreateRoomRequest;
import ru.mirea.watchroom.dto.RoomDto;
import ru.mirea.watchroom.entity.PlaybackStateEntity;
import ru.mirea.watchroom.entity.RoomEntity;
import ru.mirea.watchroom.entity.RoomParticipantEntity;
import ru.mirea.watchroom.entity.UserEntity;
import ru.mirea.watchroom.exception.ResourceNotFoundException;
import ru.mirea.watchroom.repository.PlaybackStateRepository;
import ru.mirea.watchroom.repository.RoomParticipantRepository;
import ru.mirea.watchroom.repository.RoomRepository;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomParticipantRepository participantRepository;
    private final PlaybackStateRepository playbackStateRepository;
    private final AuthService authService;
    private final DtoMapper mapper;

    public RoomService(RoomRepository roomRepository,
                       RoomParticipantRepository participantRepository,
                       PlaybackStateRepository playbackStateRepository,
                       AuthService authService,
                       DtoMapper mapper) {
        this.roomRepository = roomRepository;
        this.participantRepository = participantRepository;
        this.playbackStateRepository = playbackStateRepository;
        this.authService = authService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<RoomDto> listRooms() {
        return roomRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(mapper::toRoomDto)
            .toList();
    }

    @Transactional
    public RoomDto createRoom(CreateRoomRequest request, Long currentUserId) {
        UserEntity owner = authService.getUserById(currentUserId);

        RoomEntity room = new RoomEntity();
        room.setTitle(request.title().trim());
        room.setDescription(normalizeNullable(request.description()));
        room.setVideoUrl(request.videoUrl().trim());
        room.setOwner(owner);
        room = roomRepository.save(room);

        addParticipantIfMissing(room, owner);
        createPlaybackState(room, owner);

        return mapper.toRoomDto(room);
    }

    @Transactional(readOnly = true)
    public RoomDto getRoomDto(Long roomId) {
        return mapper.toRoomDto(getRoom(roomId));
    }

    @Transactional
    public RoomDto joinRoom(Long roomId, Long currentUserId) {
        RoomEntity room = getRoom(roomId);
        UserEntity user = authService.getUserById(currentUserId);
        addParticipantIfMissing(room, user);
        return mapper.toRoomDto(room);
    }

    @Transactional(readOnly = true)
    public RoomEntity getRoom(Long roomId) {
        return roomRepository.findById(roomId)
            .orElseThrow(() -> new ResourceNotFoundException("Комната не найдена"));
    }

    @Transactional
    public void addParticipantIfMissing(RoomEntity room, UserEntity user) {
        if (participantRepository.existsByRoomIdAndUserId(room.getId(), user.getId())) {
            return;
        }
        RoomParticipantEntity participant = new RoomParticipantEntity();
        participant.setRoom(room);
        participant.setUser(user);
        participantRepository.save(participant);
    }

    private void createPlaybackState(RoomEntity room, UserEntity owner) {
        PlaybackStateEntity state = new PlaybackStateEntity();
        state.setRoom(room);
        state.setUpdatedBy(owner);
        playbackStateRepository.save(state);
    }

    private String normalizeNullable(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
