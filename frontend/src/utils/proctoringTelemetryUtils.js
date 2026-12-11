/**
 * Proctoring Attention & Gaze Telemetry Engine
 * Tracks window blur, tab switching, and simulated webcam gaze orientation.
 */

const finiteOrZero = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? Math.max(0, num) : 0;
};

export function evaluateGazeDistribution({
  centerDurationMs = 85000,
  leftDurationMs = 5000,
  rightDurationMs = 6000,
  downDurationMs = 4000,
} = {}) {
  const safeCenter = finiteOrZero(centerDurationMs);
  const safeLeft = finiteOrZero(leftDurationMs);
  const safeRight = finiteOrZero(rightDurationMs);
  const safeDown = finiteOrZero(downDurationMs);
  const total = Math.max(1, safeCenter + safeLeft + safeRight + safeDown);

  const centerScreenPercentage = Math.round((safeCenter / total) * 100 * 10) / 10;
  const leftLookawayPercentage = Math.round((safeLeft / total) * 100 * 10) / 10;
  const rightLookawayPercentage = Math.round((safeRight / total) * 100 * 10) / 10;
  const downwardLookawayPercentage = Math.round((safeDown / total) * 100 * 10) / 10;

  let primaryGazeFocus = 'CENTER';
  if (centerScreenPercentage < 65) {
    if (leftLookawayPercentage > 25 || rightLookawayPercentage > 25) {
      primaryGazeFocus = 'DUAL_MONITOR';
    } else {
      primaryGazeFocus = 'OFF_SCREEN';
    }
  }

  return {
    centerScreenPercentage,
    leftLookawayPercentage,
    rightLookawayPercentage,
    downwardLookawayPercentage,
    primaryGazeFocus,
  };
}

export function computeIntegrityHealthScore({
  tabSwitches = 0,
  windowBlurs = 0,
  centerGazePct = 90,
  anomalies = [],
} = {}) {
  const safeTabs = finiteOrZero(tabSwitches);
  const safeBlurs = finiteOrZero(windowBlurs);
  const rawGaze = Number(centerGazePct);
  const safeGaze = Number.isFinite(rawGaze) ? Math.max(0, Math.min(100, rawGaze)) : 90;
  const safeAnomalies = Array.isArray(anomalies) ? anomalies : [];

  let score = 100;
  const deductionDetails = [];

  // Tab switch penalty (-6 per occurrence)
  if (safeTabs > 0) {
    const tabPenalty = Math.min(30, safeTabs * 6);
    score -= tabPenalty;
    deductionDetails.push(`${safeTabs} tab switch(es) detected (-${tabPenalty} pts)`);
  }

  // Window blur penalty (-4 per occurrence)
  if (safeBlurs > 0) {
    const blurPenalty = Math.min(20, safeBlurs * 4);
    score -= blurPenalty;
    deductionDetails.push(`${safeBlurs} window unfocus event(s) (-${blurPenalty} pts)`);
  }

  // Gaze penalty
  if (safeGaze < 75) {
    const gazePenalty = Math.min(20, Math.round((75 - safeGaze) * 0.6));
    score -= gazePenalty;
    deductionDetails.push(`Reduced center screen gaze: ${safeGaze}% (-${gazePenalty} pts)`);
  }

  // Anomalies
  for (const a of safeAnomalies) {
    if (a === 'MULTIPLE_FACES') {
      score -= 25;
      deductionDetails.push('Multiple faces detected in camera frame (-25 pts)');
    } else if (a === 'NO_FACE_DETECTED') {
      score -= 15;
      deductionDetails.push('Candidate absent from camera frame (-15 pts)');
    } else if (a === 'AUDIO_BACKGROUND_VOICES') {
      score -= 10;
      deductionDetails.push('Background ambient speech detected (-10 pts)');
    }
  }

  const finalScore = Math.max(10, Math.min(100, Math.round(score)));

  let status = 'EXCELLENT';
  let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  if (finalScore >= 85) {
    status = 'EXCELLENT';
    badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  } else if (finalScore >= 70) {
    status = 'MONITORED';
    badgeColor = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
  } else if (finalScore >= 50) {
    status = 'WARNING';
    badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
  } else {
    status = 'BREACH';
    badgeColor = 'bg-red-500/10 text-red-400 border-red-500/20';
  }

  return {
    score: finalScore,
    status,
    badgeColor,
    isCleared: finalScore >= 75 && tabSwitches <= 2,
    deductionDetails,
  };
}

export function summarizeProctoringRisk(integrityResult) {
  if (!integrityResult || typeof integrityResult.score !== 'number') {
    return { riskLevel: 'UNKNOWN', requiresReview: false };
  }
  if (integrityResult.score < 60 || !integrityResult.isCleared) {
    return { riskLevel: 'HIGH', requiresReview: true };
  }
  if (integrityResult.score < 85) {
    return { riskLevel: 'MODERATE', requiresReview: false };
  }
  return { riskLevel: 'LOW', requiresReview: false };
}
