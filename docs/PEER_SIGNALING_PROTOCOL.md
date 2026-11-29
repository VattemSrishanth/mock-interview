# Peer Mock Signaling Protocol & Mutual Scoring

## Room Code Normalization (`normalizeRoomCode`)
Strips non-alphanumeric symbols (retaining hyphens) and normalizes peer room codes to uppercase before initializing `PeerSignalingService` polling.

## Mutual Rubric Formula (`calculateMutualPeerScore`)
Arithmetic mean across 4 peer-evaluated dimensions (`problemSolvingScore`, `technicalAccuracyScore`, `communicationScore`, `codeQualityScore`), rounded to 1 decimal place.
