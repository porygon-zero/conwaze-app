import { describe, expect, it } from 'vitest';
import {
  crossTeamDependencyCount,
  proposalComparison,
  proposalMemberships,
} from './proposalPresentation';
import { emptyLandscape } from './model';

describe('proposal comparison', () => {
  it('describes a lower TO-BE cross-team dependency count as a reduction', () => {
    expect(proposalComparison(8, 6)).toEqual({
      asIsCrossTeamDependencyCount: 8,
      toBeCrossTeamDependencyCount: 6,
      change: -2,
      signedChange: '−2',
      changeDescription: '2 fewer cross-team dependencies (25% reduction)',
    });
  });

  it('does not calculate a percentage from a zero AS-IS baseline', () => {
    expect(proposalComparison(0, 3)).toEqual({
      asIsCrossTeamDependencyCount: 0,
      toBeCrossTeamDependencyCount: 3,
      change: 3,
      signedChange: '+3',
      changeDescription:
        '3 more cross-team dependencies (percentage change: Not applicable)',
    });
  });

  it('does not describe an unchanged count as an increase or reduction', () => {
    expect(proposalComparison(4, 4)).toMatchObject({
      signedChange: '0',
      changeDescription: 'No cross-team dependency change (0% change)',
    });
  });

  it('keeps percentage change not applicable when both zero-baseline counts are zero', () => {
    expect(proposalComparison(0, 0).changeDescription).toBe(
      'No cross-team dependency change (percentage change: Not applicable)',
    );
  });
});

describe('proposal memberships', () => {
  it('groups every proposed team with alphabetized application names', () => {
    expect(
      proposalMemberships(
        [{ name: 'Proposed Team 2' }, { name: 'Proposed Team 1' }],
        [
          { application: 'Payments', team: 'Proposed Team 2' },
          { application: 'Catalog', team: 'Proposed Team 1' },
          { application: 'Accounts', team: 'Proposed Team 2' },
        ],
      ),
    ).toEqual([
      {
        team: 'Proposed Team 1',
        applications: ['Catalog'],
      },
      {
        team: 'Proposed Team 2',
        applications: ['Accounts', 'Payments'],
      },
    ]);
  });
});

describe('cross-team dependency evidence', () => {
  it('counts each directed dependency whose assignments cross teams', () => {
    const document = emptyLandscape();
    document.landscape.dependencies = [
      {
        id: '1',
        name: 'Catalog calls Payments',
        source: 'Catalog',
        target: 'Payments',
        protocol: 'HTTP/REST',
      },
      {
        id: '2',
        name: 'Payments calls Catalog',
        source: 'Payments',
        target: 'Catalog',
        protocol: 'HTTP/REST',
      },
      {
        id: '3',
        name: 'Catalog calls Search',
        source: 'Catalog',
        target: 'Search',
        protocol: 'HTTP/REST',
      },
    ];

    expect(
      crossTeamDependencyCount(document, [
        { application: 'Catalog', team: 'Commerce' },
        { application: 'Payments', team: 'Commerce' },
        { application: 'Search', team: 'Discovery' },
      ]),
    ).toBe(1);
  });
});
