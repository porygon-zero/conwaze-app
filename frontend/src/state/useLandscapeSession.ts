import { useCallback, useEffect, useMemo, useState } from 'react';
import { DomainError } from '../domain/commands';
import {
  emptyLandscape,
  semanticFingerprint,
  type LandscapeDocument,
} from '../domain/model';

type Command = (document: LandscapeDocument) => LandscapeDocument;

export function useLandscapeSession() {
  const [document, setDocument] = useState<LandscapeDocument>(emptyLandscape);
  const [baseline, setBaseline] = useState(() =>
    semanticFingerprint(emptyLandscape()),
  );
  const [message, setMessage] = useState<string | null>(null);

  const dirty = useMemo(
    () => semanticFingerprint(document) !== baseline,
    [document, baseline],
  );

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const execute = useCallback(
    (command: Command): boolean => {
      try {
        const next = command(document);
        setDocument(next);
        setMessage(null);
        return true;
      } catch (error) {
        setMessage(
          error instanceof DomainError
            ? error.message
            : 'The operation could not be completed.',
        );
        return false;
      }
    },
    [document],
  );

  const replaceFromImport = useCallback((next: LandscapeDocument) => {
    setDocument(next);
    setBaseline(semanticFingerprint(next));
    setMessage(null);
  }, []);

  const markExported = useCallback(() => {
    setBaseline(semanticFingerprint(document));
    setMessage('Landscape exported.');
  }, [document]);

  return {
    document,
    dirty,
    message,
    setMessage,
    execute,
    replaceFromImport,
    markExported,
  };
}
