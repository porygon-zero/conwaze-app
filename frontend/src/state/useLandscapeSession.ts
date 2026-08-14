import { useCallback, useEffect, useRef, useState } from 'react';
import { DomainError } from '../domain/commands';
import {
  emptyLandscape,
  type LandscapeDocument,
  type PreliminaryProposal,
} from '../domain/model';

type Command = (document: LandscapeDocument) => LandscapeDocument;
export interface SessionMessage {
  text: string;
  severity: 'success' | 'error';
}

export function useLandscapeSession() {
  const [document, setDocument] = useState<LandscapeDocument>(emptyLandscape);
  const [message, setMessage] = useState<SessionMessage | null>(null);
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
    setMessage({ text: next, severity: 'success' });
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
    setMessage({ text: next, severity: 'error' });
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

  const unloadLandscape = useCallback(() => {
    setDocument(emptyLandscape());
    setMessage(null);
  }, []);

  const applyPreliminaryProposal = useCallback(
    (proposal: PreliminaryProposal) => {
      setDocument((current) => ({
        ...current,
        toBe: { teams: proposal.teams, assignments: proposal.assignments },
        optimization: {
          ...proposal.constraints,
          status: proposal.status,
          crossTeamDependencyCount: proposal.objective.crossTeamDependencyCount,
          proposalRevision: proposal.proposalRevision,
          landscapeFingerprint: proposal.landscapeFingerprint,
          createdAt: proposal.createdAt,
          algorithm: proposal.algorithm,
          schemaVersion: proposal.schemaVersion,
          teamSizeSquaredSum: proposal.objective.teamSizeSquaredSum,
          assignmentVector: proposal.objective.assignmentVector,
        },
      }));
      setMessage(null);
    },
    [],
  );

  return {
    document,
    message,
    setMessage,
    showTransientMessage,
    showPersistentMessage,
    execute,
    replaceFromImport,
    unloadLandscape,
    applyPreliminaryProposal,
  };
}
