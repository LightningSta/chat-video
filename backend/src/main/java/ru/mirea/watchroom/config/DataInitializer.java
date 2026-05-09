package ru.mirea.watchroom.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.support.TransactionTemplate;
import ru.mirea.watchroom.entity.MessageEntity;
import ru.mirea.watchroom.entity.PlaybackStateEntity;
import ru.mirea.watchroom.entity.RoomEntity;
import ru.mirea.watchroom.entity.RoomParticipantEntity;
import ru.mirea.watchroom.entity.UserEntity;
import ru.mirea.watchroom.repository.MessageRepository;
import ru.mirea.watchroom.repository.PlaybackStateRepository;
import ru.mirea.watchroom.repository.RoomParticipantRepository;
import ru.mirea.watchroom.repository.RoomRepository;
import ru.mirea.watchroom.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDemoData(UserRepository userRepository,
                                   RoomRepository roomRepository,
                                   RoomParticipantRepository participantRepository,
                                   MessageRepository messageRepository,
                                   PlaybackStateRepository playbackStateRepository,
                                   PasswordEncoder passwordEncoder,
                                   TransactionTemplate transactionTemplate) {
        return args -> transactionTemplate.executeWithoutResult(status ->
            seed(userRepository, roomRepository, participantRepository, messageRepository, playbackStateRepository, passwordEncoder)
        );
    }

    void seed(UserRepository userRepository,
              RoomRepository roomRepository,
              RoomParticipantRepository participantRepository,
              MessageRepository messageRepository,
              PlaybackStateRepository playbackStateRepository,
              PasswordEncoder passwordEncoder) {
        if (userRepository.count() > 0) {
            return;
        }

        UserEntity owner = new UserEntity();
        owner.setEmail("user@mail.ru");
        owner.setDisplayName("Назар Федоров");
        owner.setPasswordHash(passwordEncoder.encode("12345678"));
        owner = userRepository.save(owner);

        UserEntity guest = new UserEntity();
        guest.setEmail("guest@mail.ru");
        guest.setDisplayName("Гость проекта");
        guest.setPasswordHash(passwordEncoder.encode("12345678"));
        guest = userRepository.save(guest);

        RoomEntity room = new RoomEntity();
        room.setTitle("Демонстрационная комната");
        room.setDescription("Комната для проверки совместного просмотра видео и работы чата.");
        room.setVideoUrl("https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4");
        room.setOwner(owner);
        room = roomRepository.save(room);

        createParticipant(participantRepository, room, owner);
        createParticipant(participantRepository, room, guest);

        PlaybackStateEntity state = new PlaybackStateEntity();
        state.setRoom(room);
        state.setUpdatedBy(owner);
        playbackStateRepository.save(state);

        MessageEntity first = new MessageEntity();
        first.setRoom(room);
        first.setAuthor(owner);
        first.setText("Комната создана, можно начинать совместный просмотр.");
        messageRepository.save(first);

        MessageEntity second = new MessageEntity();
        second.setRoom(room);
        second.setAuthor(guest);
        second.setText("Чат работает, синхронизация видео доступна через API.");
        messageRepository.save(second);
    }

    private void createParticipant(RoomParticipantRepository participantRepository, RoomEntity room, UserEntity user) {
        RoomParticipantEntity participant = new RoomParticipantEntity();
        participant.setRoom(room);
        participant.setUser(user);
        participantRepository.save(participant);
    }
}
