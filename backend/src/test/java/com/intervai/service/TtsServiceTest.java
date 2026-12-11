package com.intervai.service;

import com.intervai.dto.TtsPersonaDto;
import com.intervai.dto.TtsRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class TtsServiceTest {

    private TtsService ttsService;

    @BeforeEach
    void setUp() {
        ttsService = new TtsService();
    }

    @Test
    void getAvailablePersonas_ReturnsAllConfiguredPersonas() {
        List<TtsPersonaDto> personas = ttsService.getAvailablePersonas();
        assertNotNull(personas);
        assertEquals(4, personas.size());

        assertTrue(personas.stream().anyMatch(p -> p.getId().equals("sarah")));
        assertTrue(personas.stream().anyMatch(p -> p.getId().equals("james")));
        assertTrue(personas.stream().anyMatch(p -> p.getId().equals("elena")));
        assertTrue(personas.stream().anyMatch(p -> p.getId().equals("alex")));
    }

    @Test
    void synthesizeSpeech_WhenNoApiKey_ReturnsNullGracefully() {
        TtsRequest request = TtsRequest.builder()
                .text("Test question")
                .persona("sarah")
                .build();

        byte[] result = ttsService.synthesizeSpeech(request);
        assertNull(result);
    }

    @Test
    void synthesizeSpeech_WhenNullRequestOrBlankText_ReturnsNullBeforeApiCall() {
        org.springframework.web.client.RestTemplate mockRest = org.mockito.Mockito.mock(org.springframework.web.client.RestTemplate.class);
        TtsService cloudService = new TtsService(mockRest, "sk-test-key");

        assertNull(cloudService.synthesizeSpeech(null));
        assertNull(cloudService.synthesizeSpeech(TtsRequest.builder().text("   ").persona("james").build()));
        org.mockito.Mockito.verifyNoInteractions(mockRest);
    }

    @Test
    void synthesizeSpeech_ClampsSpeedAndCachesAudioResponse() {
        org.springframework.web.client.RestTemplate mockRest = org.mockito.Mockito.mock(org.springframework.web.client.RestTemplate.class);
        byte[] expectedAudio = new byte[]{1, 2, 3, 4};
        org.mockito.ArgumentCaptor<org.springframework.http.HttpEntity> entityCaptor =
                org.mockito.ArgumentCaptor.forClass(org.springframework.http.HttpEntity.class);

        org.mockito.Mockito.when(mockRest.exchange(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.eq(org.springframework.http.HttpMethod.POST),
                entityCaptor.capture(),
                org.mockito.ArgumentMatchers.eq(byte[].class)
        )).thenReturn(org.springframework.http.ResponseEntity.ok(expectedAudio));

        TtsService cloudService = new TtsService(mockRest, "sk-test-key");
        TtsRequest fastRequest = TtsRequest.builder()
                .text("Explain eventual consistency")
                .persona("james")
                .speed(9.5)
                .build();

        byte[] first = cloudService.synthesizeSpeech(fastRequest);
        byte[] second = cloudService.synthesizeSpeech(fastRequest);

        assertArrayEquals(expectedAudio, first);
        assertArrayEquals(expectedAudio, second);
        org.mockito.Mockito.verify(mockRest, org.mockito.Mockito.times(1)).exchange(
                org.mockito.ArgumentMatchers.anyString(),
                org.mockito.ArgumentMatchers.eq(org.springframework.http.HttpMethod.POST),
                org.mockito.ArgumentMatchers.any(),
                org.mockito.ArgumentMatchers.eq(byte[].class)
        );
        java.util.Map<?, ?> sentPayload = (java.util.Map<?, ?>) entityCaptor.getValue().getBody();
        assertNotNull(sentPayload);
        assertEquals("onyx", sentPayload.get("voice"));
        assertEquals(4.0, sentPayload.get("speed"));
    }
}

