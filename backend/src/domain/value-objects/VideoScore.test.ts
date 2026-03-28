import { describe, it, expect } from 'vitest';
import { VideoScore } from './VideoScore';

describe('VideoScore', () => {
  it('returns 0 when views is 0', () => {
    const score = VideoScore.calculate({ views: 0, likes: 0, comments: 0, isRecent: false });
    expect(score.value).toBe(0);
  });

  it('caps at 100', () => {
    const score = VideoScore.calculate({ views: 100_000_000, likes: 5_000_000, comments: 1_000_000, isRecent: true });
    expect(score.value).toBe(100);
  });

  it('adds recency bonus of 10 when isRecent is true', () => {
    // Use low-engagement values that won't cap at 100
    // views=50k, likes=500 (1%), comments=10 (0.02%), not recent → 36
    const withRecency = VideoScore.calculate({ views: 50_000, likes: 500, comments: 10, isRecent: true });
    const withoutRecency = VideoScore.calculate({ views: 50_000, likes: 500, comments: 10, isRecent: false });
    expect(withRecency.value - withoutRecency.value).toBe(10);
  });

  it('calculates typical metrics correctly', () => {
    // views=1M, likes=50k (5%), comments=5k (0.5%), recent
    // (1M/1M)*40 + (50k/1M*100)*30 + (5k/1M*1000)*20 + 10
    // = 40 + 150 + 100 + 10 = 300 → capped at 100
    const score = VideoScore.calculate({ views: 1_000_000, likes: 50_000, comments: 5_000, isRecent: true });
    expect(score.value).toBe(100);
  });

  it('rounds to 2 decimal places', () => {
    // views=100k, likes=1k (1%), comments=100 (0.1%), not recent
    // (0.1)*40 + (1)*30 + (1)*20 + 0 = 4 + 30 + 20 = 54
    const score = VideoScore.calculate({ views: 100_000, likes: 1_000, comments: 100, isRecent: false });
    expect(score.value).toBe(54);
  });

  it('handles small channel metrics', () => {
    // views=10k, likes=200 (2%), comments=50 (0.5%), not recent
    // (0.01)*40 + (2)*30 + (5)*20 + 0 = 0.4 + 60 + 100 = 160.4 → capped at 100
    const score = VideoScore.calculate({ views: 10_000, likes: 200, comments: 50, isRecent: false });
    expect(score.value).toBe(100);
  });

  it('matches validate-update.js formula exactly', () => {
    // Reproduce the exact formula: (views/1M)*40 + (likes/views*100)*30 + (comments/views*1000)*20 + recencyBonus
    // views=500k, likes=10k (2%), comments=500 (0.1%), not recent
    // (0.5)*40 + (2)*30 + (1)*20 + 0 = 20 + 60 + 20 = 100 → capped at 100
    const score = VideoScore.calculate({ views: 500_000, likes: 10_000, comments: 500, isRecent: false });
    expect(score.value).toBe(100);
  });

  it('calculates low-engagement video', () => {
    // views=50k, likes=500 (1%), comments=10 (0.02%), not recent
    // (0.05)*40 + (1)*30 + (0.2)*20 + 0 = 2 + 30 + 4 = 36
    const score = VideoScore.calculate({ views: 50_000, likes: 500, comments: 10, isRecent: false });
    expect(score.value).toBe(36);
  });
});
