package com.intervai.service;

import com.intervai.dto.AssessmentRoundResultDto;
import com.intervai.dto.MultiRoundAssessmentDto;
import com.intervai.entity.AssessmentPipelineStatus;
import com.intervai.entity.AssessmentRoundType;
import com.intervai.entity.PlacementCompanyTier;
import com.intervai.exception.BadRequestException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class MultiRoundAssessmentService {

    private final Map<String, MultiRoundAssessmentDto> pipelineStorage = new ConcurrentHashMap<>();

    public MultiRoundAssessmentDto createPipeline(String candidateName, String targetCompany, String roleTitle) {
        PlacementCompanyTier tier = PlacementCompanyTier.TIER_1_PRODUCT;
        if (targetCompany != null) {
            String lower = targetCompany.toLowerCase();
            if (lower.contains("tcs") || lower.contains("infosys") || lower.contains("wipro") || lower.contains("cognizant")) {
                tier = PlacementCompanyTier.TIER_3_ENTERPRISE;
            } else if (lower.contains("swiggy") || lower.contains("zomato") || lower.contains("razorpay") || lower.contains("cred")) {
                tier = PlacementCompanyTier.TIER_2_GROWTH;
            }
        }
        return startPipeline(targetCompany, tier, roleTitle);
    }

    public MultiRoundAssessmentDto startPipeline(String companyName, PlacementCompanyTier companyTier, String targetRole) {
        String pipelineId = "PIPE-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        double cutoff = getCutoffForTier(companyTier);
        
        MultiRoundAssessmentDto pipeline = new MultiRoundAssessmentDto(
                pipelineId,
                companyName != null && !companyName.isBlank() ? companyName : "Target Enterprise",
                companyTier != null ? companyTier : PlacementCompanyTier.TIER_2_GROWTH,
                targetRole != null && !targetRole.isBlank() ? targetRole : "Software Development Engineer",
                4, // 4 standard recruitment rounds
                cutoff
        );
        
        pipelineStorage.put(pipelineId, pipeline);
        return pipeline;
    }

    public MultiRoundAssessmentDto getPipeline(String pipelineId) {
        MultiRoundAssessmentDto pipeline = pipelineStorage.get(pipelineId);
        if (pipeline == null) {
            pipeline = startPipeline("Tech Placement Assessment", PlacementCompanyTier.TIER_2_GROWTH, "Full Stack SDE");
            pipeline.setPipelineId(pipelineId);
            pipelineStorage.put(pipelineId, pipeline);
        }
        return pipeline;
    }

    public MultiRoundAssessmentDto recordRoundResult(String pipelineId, AssessmentRoundResultDto result) {
        if (result == null) {
            throw new BadRequestException("Assessment round result payload is required.");
        }
        return submitRoundResult(
                pipelineId,
                result.getRoundType(),
                result.getScore(),
                result.getKeyStrengths(),
                result.getAreasForImprovement(),
                result.getRoundTags()
        );
    }

    public MultiRoundAssessmentDto submitRoundResult(String pipelineId, AssessmentRoundType roundType, int score,
                                                      String keyStrengths, String areasForImprovement, List<String> roundTags) {
        if (pipelineId == null || pipelineId.isBlank()) {
            throw new BadRequestException("Pipeline id is required.");
        }
        MultiRoundAssessmentDto pipeline = getPipeline(pipelineId);

        if (pipeline.getStatus() == AssessmentPipelineStatus.ROUND_FAILED
                || pipeline.getStatus() == AssessmentPipelineStatus.OFFER_EXTENDED
                || pipeline.getStatus() == AssessmentPipelineStatus.REJECTED
                || pipeline.getRoundResults().size() >= pipeline.getTotalRounds()) {
            throw new BadRequestException("Assessment pipeline is already closed for further round submissions.");
        }

        int boundedScore = Math.max(0, Math.min(100, score));
        int requiredCutoff = (int) Math.round(pipeline.getCutoffThreshold());
        boolean passed = boundedScore >= requiredCutoff;

        AssessmentRoundResultDto roundResult = new AssessmentRoundResultDto(
                roundType,
                pipeline.getRoundResults().size() + 1,
                boundedScore,
                requiredCutoff,
                passed,
                keyStrengths != null ? keyStrengths : "Solid demonstration of problem-solving approach and technical baseline.",
                areasForImprovement != null ? areasForImprovement : "Further optimize boundary conditions and verbal articulation.",
                roundTags != null ? roundTags : List.of("Algorithm", "Problem Solving", "Efficiency")
        );
        
        pipeline.getRoundResults().add(roundResult);
        pipeline.setCurrentRoundIndex(pipeline.getRoundResults().size());
        pipeline.setUpdatedAt(LocalDateTime.now());
        
        // Recalculate cumulative average score
        double total = 0.0;
        for (AssessmentRoundResultDto r : pipeline.getRoundResults()) {
            total += r.getScore();
        }
        double cumulative = total / pipeline.getRoundResults().size();
        pipeline.setCumulativeScore(Math.round(cumulative * 10.0) / 10.0);
        
        // Update pipeline state
        if (!passed) {
            pipeline.setStatus(AssessmentPipelineStatus.ROUND_FAILED);
        } else if (pipeline.getRoundResults().size() >= pipeline.getTotalRounds()) {
            if (pipeline.getCumulativeScore() >= pipeline.getCutoffThreshold()) {
                pipeline.setStatus(AssessmentPipelineStatus.OFFER_EXTENDED);
            } else {
                pipeline.setStatus(AssessmentPipelineStatus.REJECTED);
            }
        } else {
            pipeline.setStatus(AssessmentPipelineStatus.ROUND_CLEARED);
        }
        
        return pipeline;
    }

    public double getCutoffForTier(PlacementCompanyTier tier) {
        if (tier == null) return 70.0;
        return switch (tier) {
            case TIER_1_PRODUCT -> 82.0;
            case TIER_2_GROWTH -> 72.0;
            case TIER_3_ENTERPRISE -> 62.0;
        };
    }
}
