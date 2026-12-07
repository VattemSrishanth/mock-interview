package com.intervai.service;

import com.intervai.dto.PlacementCompanyTemplateDto;
import com.intervai.entity.PlacementCompanyTier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class PlacementCompanyCatalogServiceTest {

    private PlacementCompanyCatalogService service;

    @BeforeEach
    void setUp() {
        service = new PlacementCompanyCatalogService();
    }

    @Test
    void catalogQueriesReturnExpectedCompaniesByTierAndSlug() {
        List<PlacementCompanyTemplateDto> all = service.getAllTemplates();
        assertEquals(6, all.size());

        List<PlacementCompanyTemplateDto> tier1 = service.getTemplatesByTier(PlacementCompanyTier.TIER_1_PRODUCT);
        assertEquals(3, tier1.size());

        Optional<PlacementCompanyTemplateDto> google = service.getTemplateBySlug("GOOGLE-SWE");
        assertTrue(google.isPresent());
        assertEquals("Google", google.get().getCompanyName());

        assertTrue(service.getTemplateBySlug(null).isEmpty());
        assertTrue(service.getTemplateBySlug("non-existent").isEmpty());
    }
}
