import { useState } from 'react';
import type {
  LandscapeDocument,
  PreliminaryProposal,
  ProposalConstraints,
} from '../domain/model';
import { generatePreliminaryProposal } from '../optimization/preliminaryClient';
import {
  defaultProposalConstraints,
  proposalConstraintsAreFeasible,
} from '../domain/proposal';
import {
  crossTeamDependencyCount,
  proposalComparison,
  proposalMemberships,
} from '../domain/proposalPresentation';

interface Props {
  document: LandscapeDocument;
  onAccepted: (proposal: PreliminaryProposal) => void;
  onError: (message: string) => void;
}

export function ProposalPanel({ document, onAccepted, onError }: Props) {
  const applicationCount = document.landscape.applications.length;
  const [constraintDraft, setConstraintDraft] = useState<
    Record<keyof ProposalConstraints, string>
  >(() => {
    const defaults = defaultProposalConstraints(document);
    return {
      teamCount: String(defaults.teamCount),
      minimumTeamSize: String(defaults.minimumTeamSize),
      maximumTeamSize: String(defaults.maximumTeamSize),
    };
  });
  const constraints: ProposalConstraints = {
    teamCount: Number(constraintDraft.teamCount),
    minimumTeamSize: Number(constraintDraft.minimumTeamSize),
    maximumTeamSize: Number(constraintDraft.maximumTeamSize),
  };
  const [generating, setGenerating] = useState(false);
  const [membershipsExpanded, setMembershipsExpanded] = useState(false);
  const feasible = proposalConstraintsAreFeasible(
    applicationCount,
    constraints,
  );

  const update = (field: keyof ProposalConstraints, value: string) =>
    setConstraintDraft((current) => ({ ...current, [field]: value }));
  const generate = async () => {
    setGenerating(true);
    try {
      onAccepted(await generatePreliminaryProposal(document, constraints));
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : 'The proposal could not be generated.',
      );
    } finally {
      setGenerating(false);
    }
  };
  const comparison =
    document.toBe && document.optimization
      ? proposalComparison(
          crossTeamDependencyCount(document, document.asIs.assignments),
          document.optimization.crossTeamDependencyCount ??
            crossTeamDependencyCount(document, document.toBe.assignments),
        )
      : null;
  const memberships = document.toBe
    ? proposalMemberships(document.toBe.teams, document.toBe.assignments)
    : [];

  return (
    <aside className="proposal-panel" aria-label="TO-BE proposal">
      <header>
        <div>
          <span className="proposal-kicker">TO-BE proposal</span>
          <h2>Proposal</h2>
        </div>
      </header>
      {document.toBe && document.optimization ? (
        <section className="proposal-result">
          <strong>Preliminary — not proven optimal</strong>
          <p>
            Feasible for {document.optimization.teamCount} proposed teams. Exact
            optimization is not included in this release.
          </p>
          {comparison && (
            <dl
              className="proposal-comparison"
              aria-label="Proposal comparison"
            >
              <div>
                <dt>AS-IS cross-team dependencies</dt>
                <dd>{comparison.asIsCrossTeamDependencyCount}</dd>
              </div>
              <div>
                <dt>TO-BE cross-team dependencies</dt>
                <dd>{comparison.toBeCrossTeamDependencyCount}</dd>
              </div>
              <div>
                <dt>Cross-team dependency change</dt>
                <dd>
                  <strong>{comparison.signedChange}</strong>{' '}
                  {comparison.changeDescription}
                </dd>
              </div>
            </dl>
          )}
          <section
            className="proposal-memberships"
            aria-labelledby="membership-title"
          >
            <div className="proposal-membership-heading">
              <h3 id="membership-title">Proposed-team memberships</h3>
              <button
                type="button"
                className="text-button"
                onClick={() => setMembershipsExpanded(true)}
              >
                Expand all
              </button>
            </div>
            {memberships.map((membership) => (
              <details key={membership.team} open={membershipsExpanded}>
                <summary>
                  {membership.team} · {membership.applications.length}{' '}
                  {membership.applications.length === 1
                    ? 'application'
                    : 'applications'}
                </summary>
                <p>{membership.applications.join(', ') || 'No applications'}</p>
              </details>
            ))}
          </section>
        </section>
      ) : (
        <section className="proposal-section">
          <h3>Constraints</h3>
          <div className="proposal-fields">
            <label>
              Proposed teams
              <input
                type="number"
                min="1"
                value={constraintDraft.teamCount}
                onChange={(event) => update('teamCount', event.target.value)}
              />
            </label>
            <label>
              Minimum applications per team
              <input
                type="number"
                min="1"
                value={constraintDraft.minimumTeamSize}
                onChange={(event) =>
                  update('minimumTeamSize', event.target.value)
                }
              />
            </label>
            <label>
              Maximum applications per team
              <input
                type="number"
                min="1"
                value={constraintDraft.maximumTeamSize}
                onChange={(event) =>
                  update('maximumTeamSize', event.target.value)
                }
              />
            </label>
          </div>
          <p className={feasible ? 'proposal-feasible' : 'proposal-infeasible'}>
            {feasible
              ? `Feasible for ${applicationCount} applications.`
              : `These bounds cannot contain all ${applicationCount} applications.`}
          </p>
          <button
            type="button"
            disabled={!feasible || generating}
            onClick={generate}
          >
            {generating ? 'Generating…' : 'Generate proposal'}
          </button>
        </section>
      )}
    </aside>
  );
}
