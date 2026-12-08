package com.intervai.service;

import com.intervai.dto.AssessmentRoundResultDto;
import com.intervai.dto.MultiRoundAssessmentDto;
import com.intervai.entity.AssessmentPipelineStatus;
import com.intervai.entity.AssessmentRoundType;
import com.intervai.entity.PlacementCompanyTier;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class MultiRoundAssessmentServiceTest {

    private MultiRoundAssessmentService service;

    @BeforeEach
    void setUp() {
        service = new MultiRoundAssessmentService();
    }

    @Test
    void createPipeline_MapsCompanyTiersAndCutoffsAccurately() {
        MultiRoundAssessmentDto google = service.createPipeline("Srishanth", "Google", "SWE");
        assertEquals(PlacementCompanyTier.TIER_1_PRODUCT, google.getCompanyTier());
        assertEquals(82.0, google.getCutoffThreshold());

        MultiRoundAssessmentDto swiggy = service.createPipeline("Srishanth", "Swiggy", "SDE");
        assertEquals(PlacementCompanyTier.TIER_2_GROWTH, swiggy.getCompanyTier());

        MultiRoundAssessmentDto tcs = service.createPipeline("Srishanth", "TCS Digital", "SE");
        assertEquals(PlacementCompanyTier.TIER_3_ENTERPRISE, tcs.getCompanyTier());
    }

    @Test
    void submitRoundResult_ClampsOutOfRangeScoresAndExtendsOfferOnFourPasses() {
        MultiRoundAssessmentDto pipeline = service.startPipeline("Amazon", PlacementCompanyTier.TIER_1_PRODUCT, "SDE-1");
        String id = pipeline.getPipelineId();

        service.submitRoundResult(id, AssessmentRoundType.CODING_OA, 150, null, null, null);
        assertEquals(100, pipeline.getRoundResults().get(0).getScore());

        service.submitRoundResult(id, AssessmentRoundType.TECHNICAL_DEEP_DIVE, 90, null, null, null);
        service.submitRoundResult(id, AssessmentRoundType.SYSTEM_DESIGN, 88, null, null, null);
        MultiRoundAssessmentDto done = service.submitRoundResult(id, AssessmentRoundType.BEHAVIORAL_HR, 86, null, null, null);

        assertEquals(AssessmentPipelineStatus.OFFER_EXTENDED, done.getStatus());
        assertThrows(BadRequestException.class, () ->
                service.submitRoundResult(id, AssessmentRoundType.CODING_OA, 95, null, null, null));
    }

    @Test
    void recordRoundResult_RejectsNullPayloadAndClosesFailedPipeline() {
        MultiRoundAssessmentDto pipeline = service.startPipeline("Google", PlacementCompanyTier.TIER_1_PRODUCT, "SWE");
        String id = pipeline.getPipelineId();

        assertThrows(BadRequestException.class, () -> service.recordRoundResult(id, null));

        AssessmentRoundResultDto failedRound = new AssessmentRoundResultDto();
        failedRound.setRoundType(AssessmentRoundType.CODING_OA);
        failedRound.setScore(-20);

        MultiRoundAssessmentDto failed = service.recordRoundResult(id, failedRound);
        assertEquals(0, failed.getRoundResults().get(0).getScore());
        assertEquals(AssessmentPipelineStatus.ROUND_FAILED, failed.getStatus());
        assertThrows(BadRequestException.class, () ->
                service.submitRoundResult(id, AssessmentRoundType.TECHNICAL_DEEP_DIVE, 90, null, null, null));
    }
}
