import { describe, expect, it } from 'vitest';
import { proposalConstraintsAreFeasible } from './proposal';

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
});
