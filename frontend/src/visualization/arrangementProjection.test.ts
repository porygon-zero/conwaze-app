import { describe, expect, it } from 'vitest';
import { emptyLandscape } from '../domain/model';
import { projectApplicationGraph } from './applicationGraph';
import { projectArrangementDocument } from './arrangementProjection';
import { projectTeamGraph } from './teamGraph';

describe('arrangement graph projections', () => {
  it('projects both graph levels from AS-IS and TO-BE assignments', () => {
    const document = emptyLandscape();
    document.landscape.teams = [{ name: 'Commerce' }, { name: 'Operations' }];
    document.landscape.applications = [
      { name: 'Catalog' },
      { name: 'Payments' },
    ];
    document.landscape.dependencies = [
      {
        id: 'catalog-payments',
        name: 'Catalog calls Payments',
        source: 'Catalog',
        target: 'Payments',
        protocol: 'HTTP/REST',
      },
    ];
    document.asIs.assignments = [
      { application: 'Catalog', team: 'Commerce' },
      { application: 'Payments', team: 'Operations' },
    ];
    document.toBe = {
      teams: [{ name: 'Proposed Team 1' }],
      assignments: [
        { application: 'Catalog', team: 'Proposed Team 1' },
        { application: 'Payments', team: 'Proposed Team 1' },
      ],
    };

    const asIs = projectArrangementDocument(document, 'as-is');
    const toBe = projectArrangementDocument(document, 'to-be');

    expect(
      projectApplicationGraph(asIs)
        .elements.filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Commerce', 'Operations']);
    expect(
      projectTeamGraph(asIs)
        .elements.filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Commerce', 'Operations']);
    expect(
      projectApplicationGraph(toBe)
        .elements.filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Proposed Team 1', 'Proposed Team 1']);
    expect(
      projectTeamGraph(toBe)
        .elements.filter((element) => element.group === 'nodes')
        .map((element) => element.data.team),
    ).toEqual(['Proposed Team 1']);
  });
});
