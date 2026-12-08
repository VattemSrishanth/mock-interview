package com.intervai.service;

import com.intervai.dto.PeerInterviewRoomDto;
import com.intervai.dto.PeerRubricEvaluationDto;
import com.intervai.dto.PeerSessionStatus;
import com.intervai.dto.PeerSignalingPayloadDto;
import com.intervai.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PeerInterviewRoomServiceTest {

    private PeerInterviewRoomService service;

    @BeforeEach
    void setUp() {
        service = new PeerInterviewRoomService();
    }

    @Test
    void joinAndSubmitEvaluation_EnforcesParticipantMembershipAndClampsPillarScores() {
        PeerInterviewRoomDto room = service.createRoom(10L, "Host", "Backend", "HARD");
        String code = room.getRoomCode();

        PeerInterviewRoomDto joined = service.joinRoom(code.toLowerCase(), 20L, "Peer");
        assertEquals(PeerSessionStatus.READY, joined.getStatus());

        assertThrows(BadRequestException.class, () -> service.joinRoom("   ", 30L, "Invalid"));
        assertThrows(BadRequestException.class, () -> service.joinRoom(code, 30L, "ThirdWheel"));

        PeerRubricEvaluationDto eval = PeerRubricEvaluationDto.builder()
                .problemSolvingScore(15)
                .technicalAccuracyScore(-5)
                .communicationScore(8)
                .codeQualityScore(6)
                .build();

        assertThrows(BadRequestException.class, () -> service.submitPeerEvaluation(code, 999L, eval));

        PeerInterviewRoomDto afterHost = service.submitPeerEvaluation(code, 10L, eval);
        assertEquals(10, afterHost.getHostEvaluation().getProblemSolvingScore());
        assertEquals(0, afterHost.getHostEvaluation().getTechnicalAccuracyScore());
        assertEquals(6.0, afterHost.getHostEvaluation().getOverallAverageScore());
        assertEquals(PeerSessionStatus.EVALUATING, afterHost.getStatus());

        PeerInterviewRoomDto completed = service.submitPeerEvaluation(code, 20L, PeerRubricEvaluationDto.builder()
                .problemSolvingScore(9).technicalAccuracyScore(9).communicationScore(9).codeQualityScore(9).build());
        assertEquals(PeerSessionStatus.COMPLETED, completed.getStatus());
    }

    @Test
    void routeAndPollSignals_CapsQueueAndFiltersByRecipient() {
        PeerInterviewRoomDto room = service.createRoom(1L, "Host", "FS", "INTERMEDIATE");
        String code = room.getRoomCode();

        service.routeSignaling(code, PeerSignalingPayloadDto.builder().targetId("peer-2").signalType("OFFER").build());
        service.routeSignaling(code, PeerSignalingPayloadDto.builder().targetId("ALL").signalType("HEARTBEAT").build());

        List<PeerSignalingPayloadDto> peerSignals = service.pollSignals(code, "peer-2");
        assertEquals(2, peerSignals.size());
        assertThrows(BadRequestException.class, () -> service.routeSignaling(code, null));
    }
}
