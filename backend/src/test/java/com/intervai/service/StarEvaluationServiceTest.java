package com.intervai.service;

import com.intervai.dto.StarEvaluationResultDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class StarEvaluationServiceTest {

    private StarEvaluationService service;

    @BeforeEach
    void setUp() {
        service = new StarEvaluationService();
    }

    @Test
    void evaluateAnswer_BlankInputReturnsZeroScoreAndIncompleteVerdict() {
        StarEvaluationResultDto res = service.evaluateAnswer("Tell me about a failure", "   ");

        assertEquals(0, res.getOverallStarScore());
        assertEquals("Incomplete Response", res.getStarVerdict());
        assertFalse(res.getActionableImprovements().isEmpty());
    }

    @Test
    void evaluateAnswer_RichStarNarrativeScoresHigh() {
        String narrative = "During my backend internship at a high-traffic fintech platform, our checkout API was timing out under peak load. " +
                "My task was to isolate the database bottlenecks and restore strict p99 SLA targets before the holiday sale. " +
                "I designed a Redis read-through cache, I analyzed slow PostgreSQL query plans, and I implemented async Kafka batching " +
                "across our payment worker nodes while adding resilient circuit breaker fallbacks for downstream settlement calls. " +
                "As a result, p99 latency was reduced by 45% and checkout errors dropped to zero.";

        StarEvaluationResultDto res = service.evaluateAnswer("Describe a scalability challenge", narrative);

        assertTrue(res.getOverallStarScore() >= 85);
        assertEquals("Exemplary STAR Structure", res.getStarVerdict());
        assertTrue(res.getActionableImprovements().isEmpty());
    }
}
