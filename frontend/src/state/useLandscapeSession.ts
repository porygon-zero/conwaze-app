import { useCallback, useEffect, useRef, useState } from 'react';
import { DomainError } from '../domain/commands';
import { emptyLandscape, type LandscapeDocument } from '../domain/model';

type Command = (document: LandscapeDocument) => LandscapeDocument;

export function useLandscapeSession() {
  const [document, setDocument] = useState<LandscapeDocument>(emptyLandscape);
  const [message, setMessage] = useState<string | null>(null);
  const messageTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (messageTimer.current !== null)
        window.clearTimeout(messageTimer.current);
    },
    [],
  );

  const showTransientMessage = useCallback((next: string) => {
    if (messageTimer.current !== null)
      window.clearTimeout(messageTimer.current);
    setMessage(next);
    messageTimer.current = window.setTimeout(() => {
      setMessage(null);
      messageTimer.current = null;
    }, 5000);
  }, []);

  const showPersistentMessage = useCallback((next: string) => {
    if (messageTimer.current !== null) {
      window.clearTimeout(messageTimer.current);
      messageTimer.current = null;
    }
    setMessage(next);
  }, []);

  const execute = useCallback(
    (command: Command): boolean => {
      try {
        const next = command(document);
        setDocument(next);
        setMessage(null);
        return true;
      } catch (error) {
        showPersistentMessage(
          error instanceof DomainError
            ? error.message
            : 'The operation could not be completed.',
        );
        return false;
      }
    },
    [document, showPersistentMessage],
  );

  const replaceFromImport = useCallback((next: LandscapeDocument) => {
    setDocument(next);
    setMessage(null);
  }, []);

  return {
    document,
    message,
    setMessage,
    showTransientMessage,
    showPersistentMessage,
    execute,
    replaceFromImport,
  };
}
