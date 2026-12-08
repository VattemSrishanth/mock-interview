package com.intervai.service;

import com.intervai.dto.CampusBatchInviteDto;
import com.intervai.dto.CandidateApplicationDto;
import com.intervai.dto.CandidateShortlistDto;
import com.intervai.dto.RecruiterPipelineStage;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class RecruiterTalentPipelineServiceTest {

    private RecruiterTalentPipelineService service;

    @BeforeEach
    void setUp() {
        service = new RecruiterTalentPipelineService();
    }

    @Test
    void listAndAdvanceStage_FiltersCleanlyAndValidatesStage() {
        List<CandidateApplicationDto> google = service.listApplications(null, "google", 90.0);
        assertEquals(1, google.size());

        CandidateApplicationDto advanced = service.advanceStage("APP-101", RecruiterPipelineStage.BAR_RAISER);
        assertEquals(RecruiterPipelineStage.BAR_RAISER, advanced.getStage());

        assertThrows(BadRequestException.class, () -> service.advanceStage("APP-101", null));
        assertThrows(BadRequestException.class, () -> service.getApplication("   "));
    }

    @Test
    void shortlistAndBatchInvite_HandleNullIdsAndBlankTokensSafely() {
        CandidateShortlistDto emptyShortlist = service.createShortlist("Empty", "Recruiter", null);
        assertEquals(0, emptyShortlist.getTotalCandidates());

        CampusBatchInviteDto batch = service.createCampusBatchInvite("AU", "CSE", 2026, List.of("a@campus.edu"));
        CampusBatchInviteDto validated = service.validateBatchInvite(batch.getInviteToken().toLowerCase());
        assertEquals(batch.getInviteToken(), validated.getInviteToken());

        assertThrows(BadRequestException.class, () -> service.validateBatchInvite(" "));
    }
}
