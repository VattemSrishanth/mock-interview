package com.intervai.service;

import com.intervai.dto.HintLadderRequest;
import com.intervai.dto.HintLadderResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AdaptiveHintServiceTest {

    private AdaptiveHintService adaptiveHintService;

    @BeforeEach
    void setUp() {
        adaptiveHintService = new AdaptiveHintService();
    }

    @Test
    void generateHint_MatchesSystemDesignAndSqlPromptsAtTierOne() {
        HintLadderRequest designReq = new HintLadderRequest("Design a distributed cache for scale", 1, "", "SYSTEM_DESIGN");
        HintLadderResponse designRes = adaptiveHintService.generateHint(designReq);
        assertEquals(1, designRes.getHintTier());
        assertEquals(5, designRes.getScorePenaltyPercent());
        assertTrue(designRes.getHintContent().contains("QPS"));

        HintLadderRequest sqlReq = new HintLadderRequest("Optimize slow SQL database query index", 1, "", "SQL");
        HintLadderResponse sqlRes = adaptiveHintService.generateHint(sqlReq);
        assertTrue(sqlRes.getHintContent().contains("B-Tree"));
    }

    @Test
    void generateHint_ClampsOutOfRangeTiersAndAppliesPenalties() {
        HintLadderResponse tierTwo = adaptiveHintService.generateHint(new HintLadderRequest("Two sum array problem", 2, "", "DSA"));
        assertEquals(2, tierTwo.getHintTier());
        assertEquals(12, tierTwo.getScorePenaltyPercent());

        HintLadderResponse clampedHigh = adaptiveHintService.generateHint(new HintLadderRequest("Graph traversal", 99, "", "DSA"));
        assertEquals(3, clampedHigh.getHintTier());
        assertEquals(25, clampedHigh.getScorePenaltyPercent());
    }
}
