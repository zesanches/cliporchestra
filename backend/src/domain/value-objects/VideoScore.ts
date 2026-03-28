export interface ScoreInput {
  views: number;
  likes: number;
  comments: number;
  isRecent: boolean;
}

export class VideoScore {
  private constructor(public readonly value: number) {}

  static calculate(input: ScoreInput): VideoScore {
    const { views, likes, comments, isRecent } = input;

    if (views === 0) return new VideoScore(0);

    const recencyBonus = isRecent ? 10 : 0;
    const raw =
      (views / 1_000_000) * 40 +
      (likes / views * 100) * 30 +
      (comments / views * 1000) * 20 +
      recencyBonus;

    const capped = Math.min(Math.round(raw * 100) / 100, 100);
    return new VideoScore(capped);
  }
}
