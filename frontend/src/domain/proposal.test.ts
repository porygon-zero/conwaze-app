import { describe, expect, it } from 'vitest';
import { emptyLandscape } from './model';
import {
  defaultProposalConstraints,
  proposalConstraintsAreFeasible,
} from './proposal';

describe('proposal constraints', () => {
  it('accepts inclusive bounds that contain every application', () => {
    expect(
      proposalConstraintsAreFeasible(12, {
        teamCount: 4,
        minimumTeamSize: 3,
        maximumTeamSize: 3,
      }),
    ).toBe(true);
    expect(
      proposalConstraintsAreFeasible(12, {
        teamCount: 5,
        minimumTeamSize: 3,
        maximumTeamSize: 3,
      }),
    ).toBe(false);
  });

  it('starts from the AS-IS team count and observed team-size range', () => {
    const document = emptyLandscape();
    document.landscape.teams = [{ name: 'Platform' }, { name: 'Product' }];
    document.landscape.applications = [
      { name: 'Identity' },
      { name: 'Catalog' },
      { name: 'Orders' },
      { name: 'Payments' },
    ];
    document.asIs.assignments = [
      { application: 'Identity', team: 'Platform' },
      { application: 'Catalog', team: 'Product' },
      { application: 'Orders', team: 'Product' },
      { application: 'Payments', team: 'Product' },
    ];

    expect(defaultProposalConstraints(document)).toEqual({
      teamCount: 2,
      minimumTeamSize: 1,
      maximumTeamSize: 3,
    });
  });

  it('keeps defaults feasible when AS-IS contains empty teams', () => {
    const document = emptyLandscape();
    document.landscape.teams = [
      { name: 'Platform' },
      { name: 'Product' },
      { name: 'Future Team' },
    ];
    document.landscape.applications = [
      { name: 'Identity' },
      { name: 'Catalog' },
      { name: 'Orders' },
      { name: 'Payments' },
    ];
    document.asIs.assignments = [
      { application: 'Identity', team: 'Platform' },
      { application: 'Catalog', team: 'Platform' },
      { application: 'Orders', team: 'Product' },
      { application: 'Payments', team: 'Product' },
    ];

    const defaults = defaultProposalConstraints(document);
    expect(defaults).toEqual({
      teamCount: 3,
      minimumTeamSize: 1,
      maximumTeamSize: 2,
    });
    expect(proposalConstraintsAreFeasible(4, defaults)).toBe(true);
  });
});
