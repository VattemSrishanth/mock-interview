# EOD Engineering Fixes & Verification (`2026-12-10`)

Two staggered bug-fix and test-hardening waves executed on `D:\Mock Interview` (`main`).

## Wave 1 (`22:21 +05:30` — `6` commits)

- `4e855d2` `fix(pacing)` — Guard non-finite (`Infinity`, `NaN`) values and bounds in [pacingUtils.js](file:///D:/Mock%20Interview/frontend/src/utils/pacingUtils.js)
- `e866ce6` `test(pacing)` — Add regression assertions for non-finite inputs and custom target bounds in [pacingUtils.test.js](file:///D:/Mock%20Interview/frontend/src/utils/pacingUtils.test.js)
- `d68c259` `fix(assessment)` — Guard optional/null request bodies and blank pipeline defaults in [MultiRoundAssessmentController.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/controller/MultiRoundAssessmentController.java)
- `4201ee0` `fix(peer)` — Validate null join/rubric payloads and blank room codes in [PeerInterviewController.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/controller/PeerInterviewController.java)
- `d5994c3` `fix(offer)` — Reject null pipelines and default blank company names before hashing in [SimulatedOfferService.java](file:///D:/Mock%20Interview/backend/src/main/java/com/intervai/service/SimulatedOfferService.java)
- `7192678` `test(offer)` — Cover null pipeline rejection and blank company fallback in [SimulatedOfferServiceTest.java](file:///D:/Mock%20Interview/backend/src/test/java/com/intervai/service/SimulatedOfferServiceTest.java)

## Wave 2 (`22:50 +05:30` — `6` commits)

- `UserService.java` — Guard null `UpdateProfileRequest`, preserve non-blank candidate names on blank updates, trim fields, filter null/blank skills, and deduplicate skills case-insensitively
- `UserServiceTest.java` — Add Mockito unit tests for missing-user lookup, null request handling, skill deduplication, email masking, and leaderboard sorting
- `ResumeParserService.java` — Fix symbolic-skill extraction regex (`C++`, `C#`, `.NET`, `Node.js`, `CI/CD`) using identifier lookarounds and prevent `"ci/cd"` from overriding Full Stack classification
- `ResumeParserServiceTest.java` — Add unit tests covering blank input guards, symbolic skill heuristics, and fenced LLM JSON parsing
- `InterviewTimerBadge.vitest.jsx` — Add regression checks for `Escape` key dialog dismissal and non-finite elapsed timer clamping
- `docs/eod_contributions_2026_12_10.md` — Summary of fixes and verification metrics

## Verification Results (After Final Edits)

- **Backend** (`.\mvnw.cmd clean test` solo): `Tests run: 103, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`)
- **Frontend** (`npm test` + `npm run build`): `19` Node test suites (`95` tests passed, `0` failed, `0` skipped), `79` Vitest files (`158` tests passed, `0` failed, `0` skipped), and `vite build` (`2884` modules built)
