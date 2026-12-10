package com.intervai.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.intervai.dto.ResumeParseResponse;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ResumeParserServiceTest {

    @Mock
    private AiService aiService;

    private ResumeParserService resumeParserService;

    @BeforeEach
    void setUp() {
        resumeParserService = new ResumeParserService(new ObjectMapper(), aiService);
    }

    @Test
    void analyzeResumeText_RejectsBlankInput() {
        assertThrows(BadRequestException.class, () -> resumeParserService.analyzeResumeText("   "));
    }

    @Test
    void analyzeResumeText_DetectsSymbolicSkillsInHeuristicFallback() {
        when(aiService.hasActiveAiKey()).thenReturn(false);

        String sampleResume = """
                Vattem Srishanth | Full Stack Engineer
                4 years of experience building scalable systems using C++, C#, .NET, Node.js, React, Spring Boot, and PostgreSQL databases.
                Projects:
                - IntervAI Mock Interview Platform with live WebSockets and sandbox runner
                """;

        ResumeParseResponse res = resumeParserService.analyzeResumeText(sampleResume);

        assertEquals("Vattem Srishanth", res.getCandidateName());
        assertEquals("Full Stack Developer", res.getSuggestedRole());
        assertEquals("Mid-level", res.getExperienceLevel());
        assertTrue(res.getDetectedSkills().contains("C++"));
        assertTrue(res.getDetectedSkills().contains("C#"));
        assertTrue(res.getDetectedSkills().contains(".NET"));
        assertTrue(res.getDetectedSkills().contains("Node.js"));
        assertTrue(res.getDetectedSkills().contains("PostgreSQL"));
        assertTrue(res.getDetectedSkills().contains("Spring Boot"));
        assertFalse(res.getKeyProjects().isEmpty());
        assertTrue(res.getWordCount() > 15);
    }

    @Test
    void analyzeResumeText_ParsesMarkdownFencedLlmJsonResponseCleanly() throws Exception {
        when(aiService.hasActiveAiKey()).thenReturn(true);
        when(aiService.executePrompt(anyString(), eq(true))).thenReturn("""
                ```json
                {
                  "candidateName": "Alice Dev",
                  "suggestedRole": "Backend Developer",
                  "experienceLevel": "3-5 years",
                  "detectedSkills": ["Java", "Spring Boot", "Java"],
                  "keyProjects": ["Distributed Cache"],
                  "summary": "Experienced backend engineer."
                }
                ```
                """);

        ResumeParseResponse res = resumeParserService.analyzeResumeText("Alice Dev backend engineer Java Spring Boot");

        assertEquals("Alice Dev", res.getCandidateName());
        assertEquals("Backend Developer", res.getSuggestedRole());
        assertEquals("Mid-level", res.getExperienceLevel());
        assertEquals(2, res.getDetectedSkills().size());
        assertEquals("Distributed Cache", res.getKeyProjects().get(0));
    }
}
