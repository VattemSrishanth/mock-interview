package com.intervai.service;

import com.intervai.dto.ResumeAlignmentRequest;
import com.intervai.dto.ResumeAlignmentResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ResumeAlignmentServiceTest {

    private ResumeAlignmentService service;

    @BeforeEach
    void setUp() {
        service = new ResumeAlignmentService();
    }

    @Test
    void alignResume_StrongBackendResumeComputesHighMatchAndTracks() {
        ResumeAlignmentRequest req = ResumeAlignmentRequest.builder()
                .targetRole("Backend Developer")
                .resumeText("Built Java Spring Boot microservices with PostgreSQL, Python, SQL, REST API, and Docker.")
                .build();

        ResumeAlignmentResponse res = service.alignResume(req);

        assertEquals(100, res.getMatchPercentage());
        assertEquals("Placement Ready (Tier 1 Fit)", res.getAlignmentTier());
        assertEquals("Advanced", res.getSuggestedInterviewDifficulty());
        assertTrue(res.getMissingKeySkills().isEmpty());
        assertTrue(res.getRecommendedInterviewTracks().stream().anyMatch(t -> t.contains("Backend Systems")));
    }

    @Test
    void alignResume_EmptyRequestFallsBackSafely() {
        ResumeAlignmentResponse res = service.alignResume(null);

        assertEquals(20, res.getMatchPercentage());
        assertEquals("Foundational Preparation Track", res.getAlignmentTier());
        assertFalse(res.getRecommendedInterviewTracks().isEmpty());
    }
}
