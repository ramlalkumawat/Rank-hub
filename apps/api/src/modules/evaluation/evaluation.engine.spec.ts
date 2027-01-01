import { evaluateTestAttempt, EvaluationQuestionInput } from './evaluation.engine';

describe('evaluateTestAttempt', () => {
  const baseQuestions: EvaluationQuestionInput[] = [
    {
      questionId: 'q1',
      sectionId: 's1',
      type: 'SINGLE_CHOICE',
      marksPositive: 2,
      marksNegative: 0.5,
      correctOptionIds: ['opt-b'],
      numericalAnswer: null,
      numericalTolerance: 0,
    },
    {
      questionId: 'q2',
      sectionId: 's1',
      type: 'SINGLE_CHOICE',
      marksPositive: 2,
      marksNegative: 0.5,
      correctOptionIds: ['opt-a'],
      numericalAnswer: null,
      numericalTolerance: 0,
    },
    {
      questionId: 'q3',
      sectionId: 's2',
      type: 'MULTI_CHOICE',
      marksPositive: 4,
      marksNegative: 1,
      correctOptionIds: ['opt-1', 'opt-3'],
      numericalAnswer: null,
      numericalTolerance: 0,
    },
    {
      questionId: 'q4',
      sectionId: 's2',
      type: 'NUMERICAL',
      marksPositive: 3,
      marksNegative: 0,
      correctOptionIds: [],
      numericalAnswer: 42.5,
      numericalTolerance: 0.1,
    },
  ];

  it('scores mixed question types with exact decimal negative marking', () => {
    const res = evaluateTestAttempt(
      baseQuestions,
      [
        { questionId: 'q1', selectedOptionIds: ['opt-b'], numericalResponse: null, paletteStatus: 'ANSWERED', timeSpentSeconds: 30 },
        { questionId: 'q2', selectedOptionIds: ['opt-c'], numericalResponse: null, paletteStatus: 'ANSWERED', timeSpentSeconds: 40 },
        { questionId: 'q3', selectedOptionIds: ['opt-3', 'opt-1'], numericalResponse: null, paletteStatus: 'ANSWERED', timeSpentSeconds: 60 },
        { questionId: 'q4', selectedOptionIds: [], numericalResponse: 42.55, paletteStatus: 'ANSWERED', timeSpentSeconds: 50 },
      ],
      { evaluateMarkedAnswered: true },
    );

    expect(res.totalScore).toBe(8.5);
    expect(res.maxMarks).toBe(11);
    expect(res.correctCount).toBe(3);
    expect(res.incorrectCount).toBe(1);
    expect(res.unattemptedCount).toBe(0);
    expect(res.accuracyPercent).toBe(75);
    expect(res.timeSpentSeconds).toBe(180);
  });

  it('allows negative total score when wrong answers exceed positive marks', () => {
    const res = evaluateTestAttempt(
      baseQuestions.slice(0, 2),
      [
        { questionId: 'q1', selectedOptionIds: ['opt-wrong'], numericalResponse: null, paletteStatus: 'ANSWERED', timeSpentSeconds: 10 },
        { questionId: 'q2', selectedOptionIds: ['opt-wrong'], numericalResponse: null, paletteStatus: 'ANSWERED', timeSpentSeconds: 15 },
      ],
      { evaluateMarkedAnswered: true },
    );

    expect(res.totalScore).toBe(-1);
    expect(res.correctCount).toBe(0);
    expect(res.incorrectCount).toBe(2);
    expect(res.accuracyPercent).toBe(0);
  });

  it('respects evaluateMarkedAnswered = false rule', () => {
    const res = evaluateTestAttempt(
      baseQuestions.slice(0, 1),
      [
        {
          questionId: 'q1',
          selectedOptionIds: ['opt-b'],
          numericalResponse: null,
          paletteStatus: 'ANSWERED_MARKED_REVIEW',
          timeSpentSeconds: 20,
        },
      ],
      { evaluateMarkedAnswered: false },
    );

    expect(res.totalScore).toBe(0);
    expect(res.unattemptedCount).toBe(1);
    expect(res.correctCount).toBe(0);
  });

  it('handles unattempted and missing answers cleanly without NaN', () => {
    const res = evaluateTestAttempt(baseQuestions, [], { evaluateMarkedAnswered: true });
    expect(res.totalScore).toBe(0);
    expect(res.unattemptedCount).toBe(4);
    expect(res.accuracyPercent).toBe(0);
  });

  it('avoids floating point drift on repeated 0.33 / 0.66 negative marking', () => {
    const thirds: EvaluationQuestionInput[] = [1, 2, 3].map((i) => ({
      questionId: `t${i}`,
      sectionId: 's1',
      type: 'SINGLE_CHOICE',
      marksPositive: 1,
      marksNegative: 0.33,
      correctOptionIds: ['a'],
      numericalAnswer: null,
      numericalTolerance: 0,
    }));

    const res = evaluateTestAttempt(
      thirds,
      [1, 2, 3].map((i) => ({
        questionId: `t${i}`,
        selectedOptionIds: ['wrong'],
        numericalResponse: null,
        paletteStatus: 'ANSWERED',
        timeSpentSeconds: 5,
      })),
      { evaluateMarkedAnswered: true },
    );

    expect(res.totalScore).toBe(-0.99);
  });
});
