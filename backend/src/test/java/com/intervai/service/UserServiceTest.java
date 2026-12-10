package com.intervai.service;

import com.intervai.dto.UpdateProfileRequest;
import com.intervai.dto.UserDto;
import com.intervai.entity.Role;
import com.intervai.entity.RoleName;
import com.intervai.entity.Skill;
import com.intervai.entity.User;
import com.intervai.exception.BadRequestException;
import com.intervai.exception.ResourceNotFoundException;
import com.intervai.repository.InterviewRepository;
import com.intervai.repository.SkillRepository;
import com.intervai.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private SkillRepository skillRepository;
    @Mock
    private InterviewRepository interviewRepository;

    private UserService userService;

    @BeforeEach
    void setUp() {
        userService = new UserService(userRepository, skillRepository, interviewRepository);
    }

    @Test
    void getUserProfile_ThrowsNotFoundForMissingUser() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> userService.getUserProfile(99L));
    }

    @Test
    void updateUserProfile_RejectsNullRequestAndDeduplicatesSkillsSafely() {
        assertThrows(BadRequestException.class, () -> userService.updateUserProfile(1L, null));

        User existing = User.builder()
                .id(1L)
                .name("Srishanth")
                .email("srishanth@example.com")
                .password("hashed")
                .roles(Set.of(Role.builder().id(1L).name(RoleName.ROLE_STUDENT).build()))
                .skills(new HashSet<>())
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(skillRepository.findByNameIgnoreCase("Java")).thenReturn(Optional.of(Skill.builder().id(10L).name("Java").build()));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(interviewRepository.countByUserId(1L)).thenReturn(2L);
        when(interviewRepository.findAverageScoreByUserId(1L)).thenReturn(84.46);
        when(interviewRepository.findMaxScoreByUserId(1L)).thenReturn(90);

        UpdateProfileRequest request = new UpdateProfileRequest();
        request.setName("   "); // Should preserve existing valid name
        request.setTargetRole("  Backend Engineer ");
        request.setSkills(Arrays.asList(" Java ", null, "  ", "java"));

        UserDto dto = userService.updateUserProfile(1L, request);

        assertEquals("Srishanth", dto.getName());
        assertEquals("Backend Engineer", dto.getTargetRole());
        assertEquals(List.of("Java"), dto.getSkills());
        assertEquals(84.5, dto.getAverageScore());
        assertEquals(90, dto.getBestScore());
        verify(skillRepository, times(1)).findByNameIgnoreCase("Java");
    }

    @Test
    void getLeaderboard_MasksEmailsAndSortsByDescendingAverageScore() {
        User u1 = User.builder().id(1L).name("Jo").email("jo@example.com").roles(Set.of()).skills(Set.of()).build();
        User u2 = User.builder().id(2L).name("Alice").email("alice@example.com").roles(Set.of()).skills(Set.of()).build();

        when(userRepository.findAll()).thenReturn(List.of(u1, u2));
        when(interviewRepository.countByUserId(1L)).thenReturn(1L);
        when(interviewRepository.findAverageScoreByUserId(1L)).thenReturn(70.0);
        when(interviewRepository.findMaxScoreByUserId(1L)).thenReturn(70);
        when(interviewRepository.countByUserId(2L)).thenReturn(3L);
        when(interviewRepository.findAverageScoreByUserId(2L)).thenReturn(92.0);
        when(interviewRepository.findMaxScoreByUserId(2L)).thenReturn(96);

        List<UserDto> board = userService.getLeaderboard();

        assertEquals(2, board.size());
        assertEquals("Alice", board.get(0).getName());
        assertEquals("al***@example.com", board.get(0).getEmail());
        assertEquals("Jo", board.get(1).getName());
        assertEquals("***@example.com", board.get(1).getEmail());
    }
}
