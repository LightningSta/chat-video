package ru.mirea.watchroom.controller;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.mirea.watchroom.dto.CreateRoomRequest;
import ru.mirea.watchroom.dto.RoomDto;
import ru.mirea.watchroom.security.AppUserPrincipal;
import ru.mirea.watchroom.service.RoomService;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public List<RoomDto> listRooms() {
        return roomService.listRooms();
    }

    @PostMapping
    public RoomDto createRoom(@Valid @RequestBody CreateRoomRequest request,
                              @AuthenticationPrincipal AppUserPrincipal principal) {
        return roomService.createRoom(request, principal.id());
    }

    @GetMapping("/{roomId}")
    public RoomDto getRoom(@PathVariable Long roomId) {
        return roomService.getRoomDto(roomId);
    }

    @PostMapping("/{roomId}/join")
    public RoomDto joinRoom(@PathVariable Long roomId,
                            @AuthenticationPrincipal AppUserPrincipal principal) {
        return roomService.joinRoom(roomId, principal.id());
    }
}
