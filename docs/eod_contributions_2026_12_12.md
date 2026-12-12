# EOD Contributions Summary — 2026-12-12 (`IntervAI / Mock Interview`)

## Overview
Completed **2026-12-12** maintenance and test hardening commits on `main` (`12` atomic commits), addressing audio tester resource cleanup, billing/UPI finite bounds, bookmark deck resilience against corrupted storage or invalid toggles, network health latency clamping, and adaptive hint service guards/rate-limiter expiry coverage.

## Commits & Changes
- `frontend/src/utils/micTestUtils.js`: ensured `MicAudioTester.start()` stops any active session before re-initializing, checks `AudioContext`/`webkitAudioContext` availability, cleans up media streams on startup failure, and clears `this.analyser = null` inside `stop()`.
- `frontend/src/utils/micTestUtils.test.js`: verified stream cleanup and analyser reset when `AudioContext` throws during initialization (`4/4` passed).
- `frontend/src/utils/billingUtils.js`: replaced `Number.isNaN` with `Number.isFinite` across `formatPaiseToRupees`, `buildUpiDeepLink`, and `computePerInterviewCostRupees`, clamping negative/non-finite currency inputs cleanly.
- `frontend/src/utils/billingUtils.test.js`: covered `Infinity`, `NaN`, and negative `paise` formatting, negative UPI deep-link amounts, and non-finite per-interview unit costs (`7/7` passed).
- `frontend/src/utils/bookmarkDeckUtils.js`: enforced `Array.isArray` parsing in `getStoredBookmarks`, preserved existing bookmarks when `toggleBookmarkQuestion` receives invalid input, and validated `VALID_STATUSES` (`NEEDS_REVISION`, `MASTERED`) in `updateBookmarkStatus`.
- `frontend/src/utils/bookmarkDeckUtils.test.js`: tested non-array localStorage recovery, bookmark preservation on `null` toggles, and invalid status rejection (`4/4` passed).
- `frontend/src/utils/healthCheckUtils.js`: guarded `timeoutMs` and `Number.isFinite(latencyMs)` in `classifyLatencyTier` and `checkBackendHealth`.
- `frontend/src/utils/healthCheckUtils.test.js`: verified `Infinity` and `NaN` classification as `'UNKNOWN'` (`1/1` passed).
- `backend/src/main/java/com/intervai/service/AdaptiveHintService.java`: threw `BadRequestException` for `null` `HintLadderRequest`, normalized casing via `Locale.ROOT`, and added Tier 2 domain guidance for system-design/caching and SQL/index queries.
- `backend/src/test/java/com/intervai/service/AdaptiveHintServiceTest.java`: covered `null` request rejection, low-tier clamping (`0 -> 1`), and Tier 2 architecture/SQL hint outputs (`3/3` passed).
- `backend/src/test/java/com/intervai/service/AiRateLimiterTest.java`: verified fixed-window rollover and expired-user eviction with a controllable `Clock` (`3/3` passed).
- `docs/eod_contributions_2026_12_12.md`: documented today's fixes and verified runs.

## Verification Scope & Results (After Code/Test Edits)
- **Backend targeted (`.\mvnw.cmd test "-Dtest=AdaptiveHintServiceTest,AiRateLimiterTest"`)**: `Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`).
- **Frontend unit suites (`node --test` across all `19` utility/service `.test.js` files)**: `98` tests passed, `0` failed, `0` skipped.
- **Frontend production build (`npm run build`)**: `vite v5.4.21` transformed `2884` modules and built in `46.35s`.
- *(Note: full `vitest run` and full `mvnw clean test` were skipped in this sprint due to the midnight cutoff window; all modified files were covered by targeted test suites and `vite build`.)*
