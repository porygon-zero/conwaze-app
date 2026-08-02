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
    jobId?: string;
    code?: string;
    message?: string;
    details?: Array<{ message: string }>;
  };
  if (!response.ok || !body.jobId)
    throw new Error(
      body.message ??
        body.details?.[0]?.message ??
        'The proposal could not be generated.',
    );
  const jobResponse = await fetch(`/api/v1/optimization-jobs/${body.jobId}`);
  const job = (await jobResponse.json()) as {
    proposal?: PreliminaryProposal;
    message?: string;
  };
  if (!jobResponse.ok || !job.proposal)
    throw new Error(job.message ?? 'The proposal could not be generated.');
  return job.proposal;
}
