import type { LandscapeDocument } from '../domain/model';
import { canonicalize } from '../domain/model';

export interface ImportIssue {
  code: string;
  path: string;
  message: string;
}

export class ImportError extends Error {
  constructor(public readonly issues: ImportIssue[]) {
    super('Landscape import failed.');
  }
}

export async function validateImport(
  candidate: unknown,
): Promise<LandscapeDocument> {
  const response = await fetch('/api/v1/landscapes/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidate),
  });
  const result = (await response.json()) as {
    valid: boolean;
    landscape?: LandscapeDocument;
    errors?: ImportIssue[];
  };
  if (!response.ok || !result.valid || !result.landscape) {
    throw new ImportError(
      result.errors ?? [
        { code: 'validation_failed', path: '/', message: 'Validation failed.' },
      ],
    );
  }
  return result.landscape;
}

export async function importFile(file: File): Promise<LandscapeDocument> {
  let candidate: unknown;
  try {
    candidate = JSON.parse(await file.text());
  } catch {
    throw new ImportError([
      {
        code: 'invalid_json',
        path: '/',
        message: 'The selected file is not valid JSON.',
      },
    ]);
  }
  return validateImport(candidate);
}

export function exportJson(document: LandscapeDocument): string {
  return `${JSON.stringify(canonicalize(document), null, 2)}\n`;
}

export function downloadLandscape(document: LandscapeDocument): void {
  const blob = new Blob([exportJson(document)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = window.document.createElement('a');
  anchor.href = url;
  anchor.download = 'conwaze-landscape.json';
  anchor.click();
  URL.revokeObjectURL(url);
}
