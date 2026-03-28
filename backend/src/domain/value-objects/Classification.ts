export type Grade = 'A' | 'B' | 'C';

const LABELS: Record<Grade, string> = {
  A: 'Cortar agora',
  B: 'Analisar manualmente',
  C: 'Pular',
};

export class Classification {
  private constructor(
    public readonly grade: Grade,
    public readonly label: string,
  ) {}

  static fromScore(score: number): Classification {
    let grade: Grade;
    if (score >= 70) grade = 'A';
    else if (score >= 40) grade = 'B';
    else grade = 'C';

    return new Classification(grade, LABELS[grade]);
  }
}
