// SSC/HSC grading used by Bangladesh education boards (uniform grading system).
// No imports so node --test can run it.

export const GRADES = [
  { min: 80, letter: "A+", gp: 5 },
  { min: 70, letter: "A", gp: 4 },
  { min: 60, letter: "A-", gp: 3.5 },
  { min: 50, letter: "B", gp: 3 },
  { min: 40, letter: "C", gp: 2 },
  { min: 33, letter: "D", gp: 1 },
  { min: 0, letter: "F", gp: 0 },
] as const;

export function gradeOf(marks: number): { letter: string; gp: number } {
  const g = GRADES.find((x) => marks >= x.min) ?? GRADES[GRADES.length - 1];
  return { letter: g.letter, gp: g.gp };
}

export function letterOfGpa(gpa: number): string {
  if (gpa >= 5) return "A+";
  if (gpa >= 4) return "A";
  if (gpa >= 3.5) return "A-";
  if (gpa >= 3) return "B";
  if (gpa >= 2) return "C";
  if (gpa >= 1) return "D";
  return "F";
}

/**
 * GPA = (sum of main-subject GPs + max(0, optional GP − 2)) / number of main subjects, capped at 5.
 * Failing any main subject (GP 0) makes the result F (GPA 0). The optional (4th) subject never causes failure.
 */
export function computeGpa(main: number[], optional?: number | null): { gpa: number; failed: boolean } {
  if (!main.length) return { gpa: 0, failed: false };
  if (main.some((g) => g === 0)) return { gpa: 0, failed: true };
  const bonus = optional != null ? Math.max(0, optional - 2) : 0;
  const raw = (main.reduce((a, b) => a + b, 0) + bonus) / main.length;
  return { gpa: Math.min(5, Math.floor(raw * 100) / 100), failed: false };
}
