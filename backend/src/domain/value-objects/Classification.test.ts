import { describe, it, expect } from 'vitest';
import { Classification } from './Classification';

describe('Classification', () => {
  it('classifies score 70 as A', () => {
    expect(Classification.fromScore(70).grade).toBe('A');
  });

  it('classifies score above 70 as A', () => {
    expect(Classification.fromScore(85).grade).toBe('A');
  });

  it('classifies score 100 as A', () => {
    expect(Classification.fromScore(100).grade).toBe('A');
  });

  it('classifies score 40 as B', () => {
    expect(Classification.fromScore(40).grade).toBe('B');
  });

  it('classifies score 69.99 as B', () => {
    expect(Classification.fromScore(69.99).grade).toBe('B');
  });

  it('classifies score 39.99 as C', () => {
    expect(Classification.fromScore(39.99).grade).toBe('C');
  });

  it('classifies score 0 as C', () => {
    expect(Classification.fromScore(0).grade).toBe('C');
  });

  it('has correct label for A', () => {
    expect(Classification.fromScore(70).label).toBe('Cortar agora');
  });

  it('has correct label for B', () => {
    expect(Classification.fromScore(50).label).toBe('Analisar manualmente');
  });

  it('has correct label for C', () => {
    expect(Classification.fromScore(10).label).toBe('Pular');
  });
});
