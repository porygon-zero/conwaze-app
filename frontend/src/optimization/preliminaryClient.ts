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
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const jobResponse = await fetch(`/api/v1/optimization-jobs/${body.jobId}`);
    const job = (await jobResponse.json()) as {
      state?: string;
      proposal?: PreliminaryProposal;
      message?: string;
      error?: { message?: string };
    };
    if (!jobResponse.ok)
      throw new Error(job.message ?? 'The proposal could not be generated.');
    if (job.proposal) return job.proposal;
    if (job.state === 'failed')
      throw new Error(
        job.error?.message ?? 'The proposal could not be generated.',
      );
    await new Promise((resolve) => window.setTimeout(resolve, 50));
  }
  throw new Error('The proposal did not finish in time.');
}
