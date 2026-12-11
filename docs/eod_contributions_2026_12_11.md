# EOD Contributions Summary — 2026-12-11 (`IntervAI / Mock Interview`)

## Overview
Completed **2026-12-11** scheduled maintenance across two waves on `main` (`6` Wave 1 commits + `7` Wave 2 commits = `13` total commits), focusing on telemetry edge-case guards, speech/STAR/TTS robustness, analytics grade safety, and regression tests.

## Wave 1 (Pushed Earlier — `b976224..08d27ae`)
- `b976224` — `frontend/src/utils/proctoringTelemetryUtils.js`: added `finiteOrZero`, clamped negative/`NaN` gaze durations, tolerated non-array/null `anomalies`, clamped `centerGazePct` to `[0, 100]`, and penalized `AUDIO_BACKGROUND_VOICES` (`-10 pts`).
- `5b8cb09` — `frontend/src/utils/proctoringTelemetryUtils.test.js`: verified `OFF_SCREEN` focus classification, invalid gaze clamping, `null` anomaly safety, and `AUDIO_BACKGROUND_VOICES` deductions (`5/5` passed).
- `86a14a6` — `frontend/src/utils/speechTelemetry.js`: guarded whitespace-only transcripts and non-finite duration/WPM values via `safeNonNegativeInt` and `Number.isFinite` checks.
- `04eafd1` — `frontend/src/utils/speechTelemetry.test.js`: covered whitespace transcripts and `Infinity`/`NaN` duration/WPM safety (`8/8` passed).
- `9c67969` — `backend/src/main/java/com/intervai/service/ProctoringAnalysisService.java`: added `BadRequestException` on `null` telemetry, bounded center/downward gaze percentages to `[0.0, 100.0]`, ignored `null` anomaly entries, and trimmed/defaulted blank candidate names.
- `08d27ae` — `backend/src/test/java/com/intervai/service/ProctoringAnalysisServiceTest.java`: verified `null` telemetry rejection, `null` anomaly skipping, and blank candidate fallback (`3/3` passed).

## Wave 2 (Verified & Pushed)
- `backend/src/main/java/com/intervai/service/TtsService.java`: guarded `null`/blank `TtsRequest` before API configuration checks, clamped speech speed to `[0.25, 4.0]`, and added a package-private constructor (`TtsService(RestTemplate, String)`) alongside `@Autowired TtsService()` for deterministic unit testing.
- `backend/src/test/java/com/intervai/service/TtsServiceTest.java`: added Mockito tests covering `null`/blank early return (`verifyNoInteractions`), `james -> onyx` persona mapping, speed clamping (`9.5 -> 4.0`), and audio cache reuse.
- `backend/src/main/java/com/intervai/service/StarEvaluationService.java`: fixed metric regex `\b` mismatch after `%` / `ms` tokens using lookaround boundaries (`Pattern.compile(...)`) so percentage and latency metrics are detected independently of action verbs.
- `backend/src/test/java/com/intervai/service/StarEvaluationServiceTest.java`: verified percentage (`99%`) and millisecond (`40ms`) metric recognition.
- `backend/src/main/java/com/intervai/service/AnalyticsService.java`: guarded non-finite `averageScore` (`NaN`/`Infinity`) in `resolveReadinessGrade` to return `"CALIBRATING"`.
- `backend/src/test/java/com/intervai/service/AnalyticsServiceTest.java`: covered `Double.NaN` and `Double.POSITIVE_INFINITY` readiness grading.
- `docs/eod_contributions_2026_12_11.md`: recorded Wave 1 & Wave 2 changes and verification outputs.

## Verification Results (After Final Edits)
- **Backend (`.\mvnw.cmd clean test`)**: `Tests run: 107, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`).
- **Frontend (`npm test`)**: All `19` `node --test` suites passed + Vitest `Test Files 79 passed (79)`, `Tests 158 passed (158)`.
- **Frontend Build (`npm run build`)**: `vite v5.4.21` transformed `2884` modules and built cleanly in `34.41s`.
