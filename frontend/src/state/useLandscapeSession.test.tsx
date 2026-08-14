import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLandscapeSession } from './useLandscapeSession';
import { emptyLandscape, type PreliminaryProposal } from '../domain/model';

afterEach(() => {
  vi.useRealTimers();
});

describe('landscape session notifications', () => {
  it('dismisses successful event messages after five seconds', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLandscapeSession());

    act(() => result.current.showTransientMessage('Imported landscape.json.'));
    expect(result.current.message).toEqual({
      text: 'Imported landscape.json.',
      severity: 'success',
    });

    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.message).toBeNull();
  });

  it('keeps error messages until they are dismissed', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useLandscapeSession());

    act(() => result.current.showPersistentMessage('Import failed.'));
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.message).toEqual({
      text: 'Import failed.',
      severity: 'error',
    });

    act(() => result.current.setMessage(null));
    expect(result.current.message).toBeNull();
  });
});

describe('proposal evidence', () => {
  it('applies a verified preliminary proposal atomically', () => {
    const { result } = renderHook(() => useLandscapeSession());
    const document = emptyLandscape();
    document.landscape.teams = [{ name: 'Current Team' }];
    document.landscape.applications = [
      { name: 'Catalog API' },
      { name: 'Order API' },
    ];
    document.asIs.assignments = [
      { application: 'Catalog API', team: 'Current Team' },
      { application: 'Order API', team: 'Current Team' },
    ];
    act(() => result.current.replaceFromImport(document));

    const proposal: PreliminaryProposal = {
      proposalRevision: 'proposal-1',
      landscapeFingerprint: 'fingerprint-1',
      createdAt: '2026-08-02T10:00:00Z',
      algorithm: { name: 'conwaze-preliminary', version: '1' },
      schemaVersion: 1,
      constraints: {
        teamCount: 1,
        minimumTeamSize: 2,
        maximumTeamSize: 2,
      },
      status: 'preliminary',
      teams: [{ name: 'Proposed Team 1' }],
      assignments: [
        { application: 'Catalog API', team: 'Proposed Team 1' },
        { application: 'Order API', team: 'Proposed Team 1' },
      ],
      objective: {
        crossTeamDependencyCount: 0,
        teamSizeSquaredSum: 4,
        assignmentVector: [0, 0],
      },
    };

    act(() => result.current.applyPreliminaryProposal(proposal));

    expect(result.current.document.toBe).toEqual({
      teams: proposal.teams,
      assignments: proposal.assignments,
    });
    expect(result.current.document.optimization).toMatchObject({
      proposalRevision: 'proposal-1',
      status: 'preliminary',
      crossTeamDependencyCount: 0,
    });
  });
});
