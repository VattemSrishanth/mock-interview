package com.intervai.service;

import com.intervai.dto.CapacityEstimateDto;
import com.intervai.dto.SystemArchitectureBlueprintDto;
import com.intervai.dto.SystemDesignNodeDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class SystemArchitectureEvaluationServiceTest {

    private SystemArchitectureEvaluationService service;

    @BeforeEach
    void setUp() {
        service = new SystemArchitectureEvaluationService();
    }

    @Test
    void calculateCapacityEstimates_ClampsMinimumDauAndComputesQps() {
        CapacityEstimateDto est = service.calculateCapacityEstimates(500L, 9.0, 2.0);

        assertEquals(10_000L, est.getDailyActiveUsers());
        assertTrue(est.getReadQps() > est.getWriteQps());
        assertTrue(est.getPeakQps() > est.getReadQps());
        assertTrue(est.getAnnualStorageTb() >= 0.0);
    }

    @Test
    void evaluateBlueprint_FlagsSingleInstanceSpofsAndMissingCache() {
        SystemArchitectureBlueprintDto blueprint = SystemArchitectureBlueprintDto.builder()
                .nodes(List.of(
                        SystemDesignNodeDto.builder()
                                .id("db1")
                                .type("SQL_DATABASE")
                                .label("PrimaryDB")
                                .instances(1)
                                .replicationStrategy("SINGLE")
                                .build(),
                        SystemDesignNodeDto.builder()
                                .id("svc1")
                                .type("MICROSERVICE")
                                .label("OrderService")
                                .instances(1)
                                .build()
                ))
                .build();

        SystemArchitectureBlueprintDto evaluated = service.evaluateBlueprint(blueprint);

        assertEquals(2, evaluated.getDetectedSinglePointsOfFailure().size());
        assertTrue(evaluated.getArchitecturalRecommendations().stream().anyMatch(r -> r.contains("Redis")));
        assertTrue(evaluated.getAvailabilityScore() < 80.0);
    }

    @Test
    void evaluateBlueprint_RewardsLoadBalancerCacheQueueAndReplicas() {
        SystemArchitectureBlueprintDto blueprint = SystemArchitectureBlueprintDto.builder()
                .nodes(List.of(
                        SystemDesignNodeDto.builder().id("lb").type("LOAD_BALANCER").label("ALB").instances(2).build(),
                        SystemDesignNodeDto.builder().id("cache").type("CACHE").label("Redis").instances(2).build(),
                        SystemDesignNodeDto.builder().id("q").type("MESSAGE_QUEUE").label("Kafka").instances(3).build(),
                        SystemDesignNodeDto.builder().id("db").type("SQL_DATABASE").label("PG").instances(2).replicationStrategy("MASTER_SLAVE").build()
                ))
                .build();

        SystemArchitectureBlueprintDto evaluated = service.evaluateBlueprint(blueprint);

        assertTrue(evaluated.getDetectedSinglePointsOfFailure().isEmpty());
        assertEquals(95.0, evaluated.getScalabilityScore());
        assertEquals(99.0, evaluated.getAvailabilityScore());
    }
}
