import type { LandscapeDocument } from '../domain/model';

export type GraphArrangement = 'as-is' | 'to-be';

export function projectArrangementDocument(
  document: LandscapeDocument,
  arrangement: GraphArrangement,
): LandscapeDocument {
  if (arrangement !== 'to-be' || !document.toBe) return document;
  return {
    ...document,
    landscape: { ...document.landscape, teams: document.toBe.teams },
    asIs: { assignments: document.toBe.assignments },
  };
}
