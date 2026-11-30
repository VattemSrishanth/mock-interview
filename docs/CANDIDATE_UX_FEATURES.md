# Candidate UX Options & Interactive Controls Guide

## Summary of Features (`v2.2.0`)
1. **Authentication Ergonomics (`LoginPage`, `RegisterPage`)**:
   - Interactive Show/Hide password visibility toggles with accessible `aria-label` states.
   - Browser session-cookie registration drafts (`sessionCookie.js`) paired with a 1-click **Clear Form** button and legacy `localStorage` purge.
2. **Interview Setup Presets & Pacing Budget (`CreateInterviewPage`, `SettingsPage`)**:
   - 1-click curated presets (*FAANG System Design*, *Startup Full-Stack*, *Senior Java / Spring*, *Frontend Sprint*).
   - Per-question pacing budget selector (`120s Sprint`, `180s Standard`, `300s Deep Dive`) and auto-narration default synced to `LiveInterviewPage`.
3. **Live Room Ergonomics (`LiveInterviewPage`)**:
   - Top-bar `KeyboardShortcutsHint` popover wired to active `Ctrl+Enter`, `Alt+M`, `Alt+S`, and `Alt+N` shortcuts plus user-configured timer targets.
4. **History Archive Analytics & CSV Export (`HistoryPage`)**:
   - Live KPI metrics strip (`Total Sessions`, `Completed`, `Average Score`, `Best Score`), quick status filter tabs, and filtered CSV download.
