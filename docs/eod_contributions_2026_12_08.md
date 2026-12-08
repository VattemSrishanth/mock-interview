# EOD Bug Audit & Engineering Contributions (`2026-12-08`)

This summary documents the three staggered bug-fix and test-hardening waves executed across `D:\Mock Interview`.

## Wave 1 — Backend Feature Hardening & Unit Tests (`22:48`–`22:49 +05:30`)

- `b7aba9c` `fix(backend): clamp assessment scores and guard closed pipelines` ([MultiRoundAssessmentService.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/service/MultiRoundAssessmentService.java))
- `f76ec2d` `test(backend): add JUnit 5 regression tests for MultiRoundAssessmentService` ([MultiRoundAssessmentServiceTest.java](file:///D:/Mock%20Interview/backend/src/test/java/com/intervai/service/MultiRoundAssessmentServiceTest.java))
- `7ef5a32` `fix(peer): validate participants, synchronize signal queue, and expire rooms` ([PeerInterviewRoomService.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/service/PeerInterviewRoomService.java))
- `eed2d92` `test(peer): add JUnit 5 tests for PeerInterviewRoomService guards and signaling` ([PeerInterviewRoomServiceTest.java](file:///D:/Mock%20Interview/backend/src/test/java/com/intervai/service/PeerInterviewRoomServiceTest.java))
- `f93355b` `fix(recruiter): harden pipeline, shortlist, and batch invite null validation` ([RecruiterTalentPipelineService.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/service/RecruiterTalentPipelineService.java))
- `2de0081` `test(recruiter): add JUnit 5 tests for RecruiterTalentPipelineService validation` ([RecruiterTalentPipelineServiceTest.java](file:///D:/Mock%20Interview/backend/src/test/java/com/intervai/service/RecruiterTalentPipelineServiceTest.java))

## Wave 2 — Frontend Logic & UI Cleanup (`23:11 +05:30`)

- `c6f767a` `fix(workout): propagate earnedXp parameter in calculateStreakUpdate and recordWorkoutCompletion` ([dailyWorkoutUtils.js](file:///D:/Mock%20Interview/frontend/src/utils/dailyWorkoutUtils.js))
- `ace8570` `test(workout): cover custom earnedXp rewards and invalid fallback in dailyWorkoutUtils` ([dailyWorkoutUtils.test.js](file:///D:/Mock%20Interview/frontend/src/utils/dailyWorkoutUtils.test.js))
- `c837b27` `fix(assessment): reset hint/offer state cleanly, guard stale pipeline responses, and clean up runner timer` ([MultiRoundAssessmentPage.jsx](file:///D:/Mock%20Interview/frontend/src/pages/MultiRoundAssessmentPage.jsx))
- `4a193bc` `fix(design): clear evaluation timer on unmount or preset switch and prevent overlapping runs` ([SystemDesignCanvas.jsx](file:///D:/Mock%20Interview/frontend/src/components/SystemDesignCanvas.jsx))
- `03f14e3` `fix(billing): guard clipboard copy and clear copy timer on unmount in BillingAndReferralsTab` ([BillingAndReferralsTab.jsx](file:///D:/Mock%20Interview/frontend/src/components/BillingAndReferralsTab.jsx))
- `0b26164` `fix(share): add Escape dismissal, dialog ARIA, stale fetch guard, and copy timer cleanup` ([ShareInterviewModal.jsx](file:///D:/Mock%20Interview/frontend/src/components/ShareInterviewModal.jsx))
- `6091a5a` `fix(upi): reset transient state on order change and clean up verification/copy timers` ([UpiCheckoutModal.jsx](file:///D:/Mock%20Interview/frontend/src/components/UpiCheckoutModal.jsx))

## Wave 3 — Final Cleanup, Billing/Sandbox Guards & EOD Wrap (`00:19 +05:30` / `18:49 UTC`)

- `CodeExecutionSandbox.jsx` — cleanup copy/insert timers on unmount and guard `navigator.clipboard?.writeText`
- `InterviewLobbyPage.jsx` — clear mic-check restart timer and clean up on unmount
- `InboxPage.jsx` — clear feedback copy timer on restart and unmount
- `ProfilePage.jsx` — clean up success banner and copy timers on unmount
- `ShareInterviewModal.vitest.jsx` — add regression test covering `Escape` key modal dismissal
- `PaymentService.java` — guard null requests and blank `planTier`/`orderId`/`paymentId` with `BadRequestException`
- `ReferralService.java` — guard null referral validation requests and null referrer user relations
- `ReferralServiceTest.java` — add Mockito unit tests for null/blank/self/tier discount and referral stats
- `CodeExecutionService.java` — handle compile timeout without `IllegalThreadStateException`, drain subprocess stdout/stderr concurrently, and extend local compile/run timeout bounds to 20s

## Verification Results

- **Backend** (`mvnw.cmd test` solo after all backend edits): `Tests run: 96, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`)
- **Frontend** (`npm test` + `npm run build` after all frontend edits): `19` Node test suites (`94` tests passed, `0` failed, `0` skipped), `79` Vitest files (`157` tests passed, `0` failed, `0` skipped), and `vite build` (`2884` modules built)
