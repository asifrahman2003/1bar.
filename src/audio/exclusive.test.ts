import { afterEach, describe, expect, it, vi } from 'vitest';
import { claimPlayback, playbackOwner, releasePlayback, stopAllPlayback } from './exclusive';

afterEach(() => stopAllPlayback());

describe('exclusive playback', () => {
  it('stops the previous owner when another player claims', () => {
    const stopA = vi.fn(() => releasePlayback('a'));
    const stopB = vi.fn();
    claimPlayback('a', stopA);
    claimPlayback('b', stopB);
    expect(stopA).toHaveBeenCalledOnce();
    expect(stopB).not.toHaveBeenCalled();
    expect(playbackOwner()).toBe('b');
  });

  it('does not stop a player that claims again', () => {
    const stop = vi.fn();
    claimPlayback('a', stop);
    claimPlayback('a', stop);
    expect(stop).not.toHaveBeenCalled();
  });

  it('only the owner can release', () => {
    claimPlayback('a', () => {});
    releasePlayback('b');
    expect(playbackOwner()).toBe('a');
    releasePlayback('a');
    expect(playbackOwner()).toBeNull();
  });
});
