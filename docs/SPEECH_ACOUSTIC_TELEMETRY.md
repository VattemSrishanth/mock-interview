# Speech & Vocal Acoustic Telemetry Rubrics

## Speech Clarity Grades (`classifySpeechClarityGrade`)
- **`EXECUTIVE`**: Filler ratio <= 2.5% AND WPM in `[120, 160]`.
- **`PROFICIENT`**: Filler ratio <= 6.0% AND WPM in `[95, 185]`.
- **`NEEDS_FOCUS`**: Elevated filler density or pacing outside conversational band.

## Acoustic Stability (`summarizePitchHealth`)
Maps `stabilityScore` windows to `STEADY` (`>= 85`), `MODERATE` (`>= 65`), and `ERRATIC` (`< 65`).
