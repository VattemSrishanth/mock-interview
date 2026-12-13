package com.intervai.service;

import com.intervai.dto.BehavioralEmotionTelemetryDto;
import com.intervai.dto.PacingWpmAnalysisDto;
import com.intervai.dto.VoiceAcousticMetricDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class VoiceAcousticAnalysisServiceTest {

    private VoiceAcousticAnalysisService service;

    @BeforeEach
    void setUp() {
        service = new VoiceAcousticAnalysisService();
    }

    @Test
    void analyzePacingAndCadence_DetectsOptimalWpmAndFillers() {
        String transcript = ("I designed an idempotent payment API using Redis locks um " +
                "and PostgreSQL transactions to eliminate double charges across distributed workers ").repeat(4);

        PacingWpmAnalysisDto result = service.analyzePacingAndCadence(transcript, 38.0);

        assertEquals("OPTIMAL", result.getPacingTier());
        assertEquals(4, result.getFillerWordCount());
        assertTrue(result.getWordsPerMinute() >= 125.0 && result.getWordsPerMinute() <= 165.0);
    }

    @Test
    void analyzePacingAndCadence_HandlesBlankTranscriptGracefully() {
        PacingWpmAnalysisDto result = service.analyzePacingAndCadence("   ", 20.0);

        assertEquals(0, result.getTotalSpokenWords());
        assertEquals(0.0, result.getWordsPerMinute());
        assertEquals("TOO_SLOW", result.getPacingTier());
    }

    @Test
    void evaluateAcousticsAndSynthesizeEmotion_ProducesConfidentComposure() {
        VoiceAcousticMetricDto acoustics = service.evaluateAcoustics(142.0, 18.0, 0.4, 0.5);
        assertEquals("BALANCED", acoustics.getVoiceSteadiness());
        assertTrue(acoustics.getConfidenceIndex() >= 80.0);

        PacingWpmAnalysisDto optimalPacing = PacingWpmAnalysisDto.builder()
                .pacingTier("OPTIMAL")
                .fillerWordCount(0)
                .build();

        BehavioralEmotionTelemetryDto emotion = service.synthesizeBehavioralEmotion(optimalPacing, acoustics, 92.0);
        assertEquals("CONFIDENT", emotion.getPrimaryEmotion());
        assertTrue(emotion.getComposureIndex() >= 85.0);
    }

    @Test
    void analyzePacingAndEvaluateAcoustics_HandleNonFiniteInputsSafely() {
        PacingWpmAnalysisDto nanPacing = service.analyzePacingAndCadence("Sample speech text", Double.NaN);
        assertEquals(0, nanPacing.getTotalSpokenWords());
        assertEquals(0.0, nanPacing.getDurationSeconds());
        assertEquals(0.0, nanPacing.getWordsPerMinute());

        VoiceAcousticMetricDto nanAcoustics = service.evaluateAcoustics(Double.NaN, Double.POSITIVE_INFINITY, -1.0, Double.NaN);
        assertEquals("MONOTONIC", nanAcoustics.getVoiceSteadiness());
        assertEquals(100.0, nanAcoustics.getPitchStabilityScore());
        assertTrue(Double.isFinite(nanAcoustics.getConfidenceIndex()));
    }
}
