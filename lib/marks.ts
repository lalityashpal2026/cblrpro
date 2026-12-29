// CBLR paper: 150 questions x 3 marks = 450 marks. No negative marking.
export const MARKS_PER_QUESTION = 3;

export function marksFor(correctCount: number): number {
  return (correctCount || 0) * MARKS_PER_QUESTION;
}

export function totalMarksFor(totalQuestions: number): number {
  return (totalQuestions || 0) * MARKS_PER_QUESTION;
}
