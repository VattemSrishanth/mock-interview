package com.intervai.service;

import com.intervai.dto.MultiRoundAssessmentDto;
import com.intervai.dto.SimulatedOfferDto;
import com.intervai.entity.PlacementCompanyTier;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SimulatedOfferServiceTest {

    private SimulatedOfferService service;

    @BeforeEach
    void setUp() {
        service = new SimulatedOfferService();
    }

    @Test
    void generateOffer_ProducesTier1PackageAndSha256Hash() {
        MultiRoundAssessmentDto pipeline = new MultiRoundAssessmentDto(
                "PIPE-1",
                "Google",
                PlacementCompanyTier.TIER_1_PRODUCT,
                "SWE L3",
                4,
                80.0
        );
        pipeline.setCumulativeScore(91.0);

        SimulatedOfferDto offer = service.generateOffer(pipeline, "Vattem Srishanth");

        assertTrue(offer.getOfferId().startsWith("OFR-"));
        assertEquals("Vattem Srishanth", offer.getCandidateName());
        assertEquals("Google", offer.getCompanyName());
        assertEquals(320000000L, offer.getTotalCompensationPaise());
        assertEquals(96.5, offer.getPercentileScore());
        assertNotNull(offer.getDigitalVerificationHash());
        assertEquals(64, offer.getDigitalVerificationHash().length());
    }

    @Test
    void generateOffer_DefaultsNullCandidateNameAndTierCleanly() {
        MultiRoundAssessmentDto pipeline = new MultiRoundAssessmentDto();
        pipeline.setCompanyName("Acme Corp");
        pipeline.setCumulativeScore(72.0);

        SimulatedOfferDto offer = service.generateOffer(pipeline, "   ");

        assertEquals("Qualified Candidate", offer.getCandidateName());
        assertEquals(PlacementCompanyTier.TIER_2_GROWTH, offer.getCompanyTier());
        assertEquals(74.5, offer.getPercentileScore());
    }

    @Test
    void generateOffer_RejectsNullPipelineAndDefaultsBlankCompanyName() {
        assertThrows(BadRequestException.class, () -> service.generateOffer(null, "Srishanth"));

        MultiRoundAssessmentDto pipeline = new MultiRoundAssessmentDto();
        pipeline.setCompanyTier(PlacementCompanyTier.TIER_3_ENTERPRISE);
        pipeline.setCompanyName("   ");
        pipeline.setCumulativeScore(62.0);

        SimulatedOfferDto offer = service.generateOffer(pipeline, "  Srishanth  ");
        assertEquals("Srishanth", offer.getCandidateName());
        assertEquals("Technology Partner", offer.getCompanyName());
        assertEquals(85000000L, offer.getTotalCompensationPaise());
        assertEquals(60.0, offer.getPercentileScore());
    }
}
