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
