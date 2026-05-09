package ru.mirea.watchroom.fuzzing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.linesOf;
import static org.assertj.core.api.InstanceOfAssertFactories.spliterator;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.RepeatedTest;
import org.junit.jupiter.api.Test;
import ru.mirea.watchroom.dto.CreateRoomRequest;
import ru.mirea.watchroom.dto.RegisterRequest;
import ru.mirea.watchroom.dto.SendMessageRequest;
import ru.mirea.watchroom.dto.UpdatePlaybackRequest;
import ru.mirea.watchroom.entity.PlaybackStatus;

class RequestValidationFuzzingTest {

    private static final Validator VALIDATOR = Validation.buildDefaultValidatorFactory().getValidator();
    private static final Random RANDOM = new Random(20260505L);

    @Test
    void blankChatMessagesAreRejected() {
        for (String text : new String[] {"", " ", "\t", "\n", "   \n   "}) {
            Set<ConstraintViolation<SendMessageRequest>> violations = VALIDATOR.validate(new SendMessageRequest(text));

            assertThat(violations).isNotEmpty();
        }
    }

    @RepeatedTest(30)
    void tooLongChatMessagesAreRejected() {
        String text = randomString(2001 + RANDOM.nextInt(300), "абвAB12 <>'\"");

        Set<ConstraintViolation<SendMessageRequest>> violations = VALIDATOR.validate(new SendMessageRequest(text));

        assertThat(violations).isNotEmpty();
    }

    @RepeatedTest(30)
    void safeLengthNonBlankChatMessagesPassValidation() {
        String text = randomString(1 + RANDOM.nextInt(500), "абвгдеABC123 .,!?-_");

        Set<ConstraintViolation<SendMessageRequest>> violations = VALIDATOR.validate(new SendMessageRequest(text));

        assertThat(violations).isEmpty();
    }

    @Test
    void invalidEmailsAreRejectedDuringRegistration() {
        for (String email : new String[] {"", " ", "mail", "mail@", "@site.ru", "user site.ru", "user@@site.ru"}) {
            RegisterRequest request = new RegisterRequest("Пользователь", email, "12345678");

            Set<ConstraintViolation<RegisterRequest>> violations = VALIDATOR.validate(request);

            assertThat(violations)
                .anyMatch(violation -> violation.getPropertyPath().toString().equals("email"));
        }
    }

    @RepeatedTest(30)
    void generatedInvalidEmailsAreRejectedDuringRegistration() {
        String email = randomString(1 + RANDOM.nextInt(40), "abcdefghijklmnopqrstuvwxyz") + "-without-at";
        RegisterRequest request = new RegisterRequest("Пользователь", email, "12345678");

        Set<ConstraintViolation<RegisterRequest>> violations = VALIDATOR.validate(request);

        assertThat(violations)
            .anyMatch(violation -> violation.getPropertyPath().toString().equals("email"));
    }

    @Test
    void suspiciousVideoUrlsAreRejected() {
        for (String videoUrl : new String[] {
            "not-a-url",
            "localhost/video",
            "video.mp4",
            "<script>alert(1)</script>"
        }) {
            CreateRoomRequest request = new CreateRoomRequest("Комната", "Описание", videoUrl);

            Set<ConstraintViolation<CreateRoomRequest>> violations = VALIDATOR.validate(request);

            assertThat(violations)
                .anyMatch(violation -> violation.getPropertyPath().toString().equals("videoUrl"));
        }
    }

    @RepeatedTest(30)
    void generatedSuspiciousVideoUrlsAreRejected() {
        String videoUrl = randomString(1 + RANDOM.nextInt(120), "abc123<>'\" ");
        if (videoUrl.startsWith("http://") || videoUrl.startsWith("https://")) {
            videoUrl = "bad-" + videoUrl;
        }
        CreateRoomRequest request = new CreateRoomRequest("Комната", "Описание", videoUrl);

        Set<ConstraintViolation<CreateRoomRequest>> violations = VALIDATOR.validate(request);

        assertThat(violations)
            .anyMatch(violation -> violation.getPropertyPath().toString().equals("videoUrl"));
    }

    @RepeatedTest(30)
    void negativePlaybackTimeIsRejected() {
        double seconds = -1.0 - RANDOM.nextInt(100_000);
        UpdatePlaybackRequest request = new UpdatePlaybackRequest(PlaybackStatus.PAUSED, seconds);

        Set<ConstraintViolation<UpdatePlaybackRequest>> violations = VALIDATOR.validate(request);

        assertThat(violations)
            .anyMatch(violation -> violation.getPropertyPath().toString().equals("currentTime"));
    }

    private static String randomString(int length, String alphabet) {
        StringBuilder result = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            result.append(alphabet.charAt(RANDOM.nextInt(alphabet.length())));
        }
        return result.toString();
    }
}
