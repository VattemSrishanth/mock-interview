package com.intervai.service;

import com.intervai.dto.GazeAttentionZoneDto;
import com.intervai.dto.ProctoringAnomalyType;
import com.intervai.dto.ProctoringAuditReportDto;
import com.intervai.dto.ProctoringTelemetryDto;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ProctoringAnalysisServiceTest {

    private ProctoringAnalysisService service;

    @BeforeEach
    void setUp() {
        service = new ProctoringAnalysisService();
    }

    @Test
    void evaluateSessionTelemetry_CleanSessionReturnsVerifiedAuthenticAndStoresReport() {
        ProctoringTelemetryDto telemetry = ProctoringTelemetryDto.builder()
                .sessionToken("sess-clean-1")
                .candidateUserId(42L)
                .tabSwitchCount(0)
                .windowBlurCount(0)
                .gazeDistribution(GazeAttentionZoneDto.builder()
                        .centerScreenPercentage(94.0)
                        .downwardLookawayPercentage(2.0)
                        .primaryGazeFocus("CENTER")
                        .build())
                .build();

        ProctoringAuditReportDto report = service.evaluateSessionTelemetry(telemetry, "Srishanth");

        assertEquals(100.0, report.getIntegrityScore());
        assertTrue(report.isVerifiedClear());
        assertEquals("VERIFIED_AUTHENTIC", report.getProctoringVerdict());
        assertEquals("Srishanth", report.getCandidateName());

        ProctoringAuditReportDto fetched = service.getReport("sess-clean-1");
        assertEquals(report.getReportId(), fetched.getReportId());
    }

    @Test
    void evaluateSessionTelemetry_SevereAnomaliesTriggerIntegrityBreach() {
        ProctoringTelemetryDto telemetry = ProctoringTelemetryDto.builder()
                .sessionToken("sess-breach-1")
                .tabSwitchCount(4)
                .windowBlurCount(3)
                .gazeDistribution(GazeAttentionZoneDto.builder()
                        .centerScreenPercentage(50.0)
                        .downwardLookawayPercentage(30.0)
                        .build())
                .activeAnomalies(List.of(
                        ProctoringAnomalyType.MULTIPLE_FACES,
                        ProctoringAnomalyType.AUDIO_BACKGROUND_VOICES
                ))
                .build();

        ProctoringAuditReportDto report = service.evaluateSessionTelemetry(telemetry, null);

        assertFalse(report.isVerifiedClear());
        assertEquals("INTEGRITY_BREACH", report.getProctoringVerdict());
        assertTrue(report.getIntegrityScore() < 65.0);
        assertEquals("Candidate", report.getCandidateName());
    }

    @Test
    void evaluateSessionTelemetry_RejectsNullTelemetryAndIgnoresNullAnomalies() {
        assertThrows(BadRequestException.class, () -> service.evaluateSessionTelemetry(null, "Srishanth"));

        ProctoringTelemetryDto telemetry = ProctoringTelemetryDto.builder()
                .sessionToken("sess-flag-1")
                .tabSwitchCount(3)
                .activeAnomalies(Arrays.asList(null, ProctoringAnomalyType.NO_FACE_DETECTED))
                .build();

        ProctoringAuditReportDto report = service.evaluateSessionTelemetry(telemetry, "   ");
        assertEquals("Candidate", report.getCandidateName());
        assertEquals("FLAGGED_FOR_REVIEW", report.getProctoringVerdict());
        assertFalse(report.isVerifiedClear());
        assertEquals(67.0, report.getIntegrityScore());
    }
}
