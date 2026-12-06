/**
 * @file src/theory/position.test.ts
 * @author Asifur Rahman
 * @description Unit tests for `theory/position.ts`: Live-style bar.beat and bar.beat.sixteenth
 * labels and the ruler.
 */

import { describe, expect, it } from 'vitest';
import { beatLabel, beatLabels, rulerLabel, stepLabel } from './position';

describe('Live-style positions', () => {
  it('labels beats as bar.beat', () => {
    expect(beatLabel(0)).toBe('1.1');
    expect(beatLabel(14)).toBe('4.3');
  });

  it('writes the ruler like Live: the bar number alone on the downbeat', () => {
    expect(beatLabels(2)).toEqual(['1', '1.2', '1.3', '1.4', '2', '2.2', '2.3', '2.4']);
    expect(rulerLabel(8)).toBe('3');
  });

  it('labels 16ths as bar.beat.sixteenth', () => {
    expect(stepLabel(0)).toBe('1.1.1');
    expect(stepLabel(5)).toBe('1.2.2');
    expect(stepLabel(15)).toBe('1.4.4');
    expect(stepLabel(16 + 9)).toBe('2.3.2');
  });
});
