import type {
  LandscapeDocument,
  PreliminaryProposal,
  ProposalConstraints,
} from '../domain/model';

export async function generatePreliminaryProposal(
  landscape: LandscapeDocument,
  constraints: ProposalConstraints,
): Promise<PreliminaryProposal> {
  const response = await fetch('/api/v1/optimization-jobs', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ landscape, constraints }),
  });
  const body = (await response.json()) as {
    proposal?: PreliminaryProposal;
    error?: string;
    errors?: Array<{ message: string }>;
  };
  if (!response.ok || !body.proposal)
    throw new Error(
      body.error ??
        body.errors?.[0]?.message ??
        'The proposal could not be generated.',
    );
  return body.proposal;
}
