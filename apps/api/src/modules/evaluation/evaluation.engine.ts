import { PaletteStatus, QuestionType } from '@rankhub/types';

export interface EvaluationQuestionInput {
  questionId: string;
  sectionId: string;
  type: QuestionType;
  marksPositive: number;
  marksNegative: number;
  correctOptionIds: string[];
  numericalAnswer: number | null;
  numericalTolerance: number;
}

export interface EvaluationAnswerInput {
  questionId: string;
  selectedOptionIds: string[];
  numericalResponse: number | null;
  paletteStatus: PaletteStatus;
  timeSpentSeconds: number;
}

export interface EvaluationSectionSummary {
  sectionId: string;
  score: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercent: number;
  timeSpentSeconds: number;
}

export interface EvaluationResult {
  totalScore: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercent: number;
  timeSpentSeconds: number;
  sections: EvaluationSectionSummary[];
}

function toCents(value: number): number {
  return Math.round(value * 100);
}

function fromCents(cents: number): number {
  return Number((cents / 100).toFixed(2));
}

function isSameIdSet(a: string[], b: string[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size !== setB.size) return false;
  for (const id of setA) {
    if (!setB.has(id)) return false;
  }
  return true;
}

export function evaluateTestAttempt(
  questions: EvaluationQuestionInput[],
  answers: EvaluationAnswerInput[],
  options: { evaluateMarkedAnswered: boolean },
): EvaluationResult {
  const answerMap = new Map<string, EvaluationAnswerInput>();
  for (const a of answers) {
    answerMap.set(a.questionId, a);
  }

  const sectionBuckets = new Map<
    string,
    {
      scoreCents: number;
      maxCents: number;
      correct: number;
      incorrect: number;
      unattempted: number;
      timeSec: number;
    }
  >();

  let totalScoreCents = 0;
  let totalMaxCents = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let totalUnattempted = 0;
  let totalTimeSec = 0;

  for (const q of questions) {
    let bucket = sectionBuckets.get(q.sectionId);
    if (!bucket) {
      bucket = { scoreCents: 0, maxCents: 0, correct: 0, incorrect: 0, unattempted: 0, timeSec: 0 };
      sectionBuckets.set(q.sectionId, bucket);
    }

    const posCents = toCents(q.marksPositive);
    const negCents = toCents(Math.abs(q.marksNegative));
    bucket.maxCents += posCents;
    totalMaxCents += posCents;

    const ans = answerMap.get(q.questionId);
    if (ans) {
      bucket.timeSec += Math.max(0, ans.timeSpentSeconds);
      totalTimeSec += Math.max(0, ans.timeSpentSeconds);
    }

    const hasResponse =
      ans !== undefined &&
      (q.type === 'NUMERICAL'
        ? ans.numericalResponse !== null && Number.isFinite(ans.numericalResponse)
        : ans.selectedOptionIds.length > 0);

    const skipMarked =
      !options.evaluateMarkedAnswered && ans?.paletteStatus === 'ANSWERED_MARKED_REVIEW';

    if (!ans || !hasResponse || skipMarked) {
      bucket.unattempted += 1;
      totalUnattempted += 1;
      continue;
    }

    let isCorrect = false;
    if (q.type === 'NUMERICAL') {
      if (q.numericalAnswer !== null && ans.numericalResponse !== null) {
        isCorrect = Math.abs(ans.numericalResponse - q.numericalAnswer) <= Math.max(0, q.numericalTolerance);
      }
    } else {
      isCorrect = isSameIdSet(ans.selectedOptionIds, q.correctOptionIds);
    }

    if (isCorrect) {
      bucket.scoreCents += posCents;
      bucket.correct += 1;
      totalScoreCents += posCents;
      totalCorrect += 1;
    } else {
      bucket.scoreCents -= negCents;
      bucket.incorrect += 1;
      totalScoreCents -= negCents;
      totalIncorrect += 1;
    }
  }

  const totalAttempted = totalCorrect + totalIncorrect;
  const accuracyPercent =
    totalAttempted === 0 ? 0 : Number(((totalCorrect / totalAttempted) * 100).toFixed(2));

  const sections: EvaluationSectionSummary[] = [];
  for (const [sectionId, b] of sectionBuckets.entries()) {
    const attempted = b.correct + b.incorrect;
    sections.push({
      sectionId,
      score: fromCents(b.scoreCents),
      maxMarks: fromCents(b.maxCents),
      correctCount: b.correct,
      incorrectCount: b.incorrect,
      unattemptedCount: b.unattempted,
      accuracyPercent: attempted === 0 ? 0 : Number(((b.correct / attempted) * 100).toFixed(2)),
      timeSpentSeconds: b.timeSec,
    });
  }

  return {
    totalScore: fromCents(totalScoreCents),
    maxMarks: fromCents(totalMaxCents),
    correctCount: totalCorrect,
    incorrectCount: totalIncorrect,
    unattemptedCount: totalUnattempted,
    accuracyPercent,
    timeSpentSeconds: totalTimeSec,
    sections,
  };
}
