package ru.mirea.watchroom.controller;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import ru.mirea.watchroom.dto.PlaybackStateDto;
import ru.mirea.watchroom.dto.UpdatePlaybackRequest;
import ru.mirea.watchroom.security.AppUserPrincipal;
import ru.mirea.watchroom.service.PlaybackService;

@RestController
@RequestMapping("/api/rooms/{roomId}/playback")
public class PlaybackController {

    private final PlaybackService playbackService;

    public PlaybackController(PlaybackService playbackService) {
        this.playbackService = playbackService;
    }

    @GetMapping
    public PlaybackStateDto getPlayback(@PathVariable Long roomId) {
        return playbackService.getPlayback(roomId);
    }

    @PutMapping
    public PlaybackStateDto updatePlayback(@PathVariable Long roomId,
                                           @Valid @RequestBody UpdatePlaybackRequest request,
                                           @AuthenticationPrincipal AppUserPrincipal principal) {
        return playbackService.updatePlayback(roomId, request, principal.id());
    }
}
