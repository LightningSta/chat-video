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
import ru.mirea.watchroom.dto.MessageDto;
import ru.mirea.watchroom.dto.SendMessageRequest;
import ru.mirea.watchroom.security.AppUserPrincipal;
import ru.mirea.watchroom.service.MessageService;

@RestController
@RequestMapping("/api/rooms/{roomId}/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping
    public List<MessageDto> listMessages(@PathVariable Long roomId) {
        return messageService.listMessages(roomId);
    }

    @PostMapping
    public MessageDto sendMessage(@PathVariable Long roomId,
                                  @Valid @RequestBody SendMessageRequest request,
                                  @AuthenticationPrincipal AppUserPrincipal principal) {
        return messageService.sendMessage(roomId, request, principal.id());
    }
}
