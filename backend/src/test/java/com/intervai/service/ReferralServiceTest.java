package com.intervai.service;

import com.intervai.dto.ReferralStatsDto;
import com.intervai.dto.ReferralValidationDto;
import com.intervai.dto.ValidateReferralRequest;
import com.intervai.entity.PaymentStatus;
import com.intervai.entity.PricingPlanTier;
import com.intervai.entity.User;
import com.intervai.entity.UserCreditWallet;
import com.intervai.repository.PaymentTransactionRepository;
import com.intervai.repository.UserCreditWalletRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReferralServiceTest {

    @Mock
    private UserCreditWalletRepository walletRepository;

    @Mock
    private PaymentTransactionRepository transactionRepository;

    @Mock
    private CreditWalletService creditWalletService;

    private ReferralService referralService;

    @BeforeEach
    void setUp() {
        referralService = new ReferralService(walletRepository, transactionRepository, creditWalletService);
        ReflectionTestUtils.setField(referralService, "frontendUrl", "https://intervai.example/");
    }

    @Test
    void validateReferralCode_HandlesNullBlankSelfAndTierDiscounts() {
        ReferralValidationDto nullRes = referralService.validateReferralCode(10L, null);
        assertFalse(nullRes.isValid());

        UserCreditWallet own = UserCreditWallet.builder().referralCode("SELF-11").build();
        when(creditWalletService.getOrCreateWallet(10L)).thenReturn(own);

        ReferralValidationDto selfRes = referralService.validateReferralCode(10L,
                ValidateReferralRequest.builder().referralCode("self-11").planTier(PricingPlanTier.STARTER_PACK_149).build());
        assertFalse(selfRes.isValid());

        UserCreditWallet friendWallet = UserCreditWallet.builder()
                .user(User.builder().id(20L).name("Srishanth").build())
                .referralCode("FRIEND-22")
                .build();
        when(walletRepository.findByReferralCode("FRIEND-22")).thenReturn(Optional.of(friendWallet));

        ReferralValidationDto passRes = referralService.validateReferralCode(10L,
                ValidateReferralRequest.builder().referralCode("friend-22").planTier(PricingPlanTier.UNLIMITED_PASS_299).build());
        assertTrue(passRes.isValid());
        assertEquals(50, passRes.getDiscountRupees());
        assertEquals(5000L, passRes.getDiscountPaise());
        assertEquals("S***h", passRes.getReferrerName());
    }

    @Test
    void getReferralStats_BuildsShareUrlAndCountsConversions() {
        UserCreditWallet wallet = UserCreditWallet.builder().referralCode("SRI-8899").build();
        when(creditWalletService.getOrCreateWallet(10L)).thenReturn(wallet);
        when(walletRepository.countByReferredByCode("SRI-8899")).thenReturn(4L);
        when(transactionRepository.countByAppliedReferralCodeAndStatus("SRI-8899", PaymentStatus.SUCCESS)).thenReturn(2L);

        ReferralStatsDto stats = referralService.getReferralStats(10L);

        assertEquals("SRI-8899", stats.getReferralCode());
        assertEquals("https://intervai.example/register?ref=SRI-8899", stats.getShareUrl());
        assertEquals(4L, stats.getFriendsInvitedCount());
        assertEquals(2L, stats.getSuccessfulConversionsCount());
        assertEquals(2L, stats.getBonusCreditsEarned());
    }
}
