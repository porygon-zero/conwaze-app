import cytoscape, {
  type Core,
  type EventObject,
  type SingularElementArgument,
} from 'cytoscape';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PROTOCOLS,
  semanticFingerprint,
  type LandscapeDocument,
  type Protocol,
} from '../domain/model';
import { protocolLabel } from '../ui/protocolLabels';
import { SearchableChooser } from '../ui/SearchableChooser';
import { HelpTip } from '../ui/HelpTip';
import {
  projectApplicationGraph,
  teamLegend,
  type ApplicationNodeData,
  type DependencyEdgeData,
} from './applicationGraph';
import {
  projectArrangementDocument,
  type GraphArrangement,
} from './arrangementProjection';
import { planEdgeRoutes } from './edgeRouting';
import { denseDependencyLayout } from './denseLayout';
import {
  clearGraphNeighborhoodFocus,
  focusGraphNeighborhood,
  nextPinnedZoomMode,
  type PinnedZoomMode,
} from './hoverFocus';
import {
  projectTeamGraph,
  type AggregatedTeamEdgeData,
  type TeamNodeData,
} from './teamGraph';

interface Props {
  document: LandscapeDocument;
  initialLevel?: GraphLevel;
  onLevelChange?: (level: GraphLevel) => void;
  onOpenLandscape: () => void;
  onImport: () => void;
}

type GraphLevel = 'applications' | 'teams';
type TooltipKind =
  | 'application'
  | 'dependency'
  | 'team'
  | 'aggregated-dependency';
type TooltipData =
  | ApplicationNodeData
  | DependencyEdgeData
  | TeamNodeData
  | AggregatedTeamEdgeData;

interface TooltipState {
  kind: TooltipKind;
  x: number;
  y: number;
  data: TooltipData;
}

interface CachedLayout {
  positions: Record<string, { x: number; y: number }>;
  routes: Array<{ id: string; weights: number[]; distances: number[] }>;
}

interface ViewportState {
  zoom: number;
  pan: { x: number; y: number };
  pinnedNodeId: string | null;
  pinnedZoomMode: PinnedZoomMode;
}

const clampZoom = (zoom: number) => Math.min(3, Math.max(0.15, zoom));

export function ApplicationGraph({
  document,
  initialLevel = 'applications',
  onLevelChange,
  onOpenLandscape,
  onImport,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const tokenRef = useRef(0);
  const layoutCacheRef = useRef(new Map<string, CachedLayout>());
  const viewportRef = useRef<ViewportState | null>(null);
  const proposalRevisionRef = useRef(
    document.optimization?.proposalRevision ?? null,
  );
  const [controlsVisible, setControlsVisible] = useState(true);
  const [level, setLevel] = useState<GraphLevel>(initialLevel);
  const [arrangement, setArrangement] = useState<GraphArrangement>(
    document.toBe ? 'to-be' : 'as-is',
  );
  const [status, setStatus] = useState<'idle' | 'layout' | 'ready' | 'error'>(
    'idle',
  );
  const [error, setError] = useState('');
  const [layoutFingerprint, setLayoutFingerprint] = useState('');
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [selectedTeamsByArrangement, setSelectedTeamsByArrangement] = useState<
    Record<GraphArrangement, string[]>
  >({ 'as-is': [], 'to-be': [] });
  const [selectedProtocols, setSelectedProtocols] = useState<Protocol[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchStatus, setSearchStatus] = useState('');
  const selectedTeams = selectedTeamsByArrangement[arrangement];
  const arrangementProjectionDocument = useMemo<LandscapeDocument>(() => {
    return projectArrangementDocument(document, arrangement);
  }, [arrangement, document]);
  const projection = useMemo(
    () =>
      level === 'applications'
        ? projectApplicationGraph(arrangementProjectionDocument, {
            teams: selectedTeams,
            protocols: selectedProtocols,
          })
        : projectTeamGraph(arrangementProjectionDocument, {
            teams: selectedTeams,
            protocols: selectedProtocols,
          }),
    [arrangementProjectionDocument, level, selectedProtocols, selectedTeams],
  );
  const documentFingerprint = useMemo(
    () => semanticFingerprint(arrangementProjectionDocument),
    [arrangementProjectionDocument],
  );
  const filterFingerprint = `${selectedTeams.join('\u0001')}\u0000${selectedProtocols.join('\u0001')}`;
  const layoutCacheKey = `${documentFingerprint}\u0000${level}\u0000${filterFingerprint}`;
  const dense =
    arrangementProjectionDocument.landscape.dependencies.length > 500 ||
    projection.elements.filter((element) => element.group === 'edges').length >
      500;
  const hasTeams = arrangementProjectionDocument.landscape.teams.length > 0;
  const hasApplications =
    arrangementProjectionDocument.landscape.applications.length > 0;
  const searchOptions = projection.elements.flatMap((element) => {
    if (element.group !== 'nodes') return [];
    return [
      {
        id: String(element.data.id),
        label: String(
          level === 'applications' ? element.data.label : element.data.team,
        ),
      },
    ];
  });

  const fit = () => cyRef.current?.fit(undefined, 42);
  const zoomBy = (factor: number) => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.zoom({
      level: clampZoom(cy.zoom() * factor),
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  };
  const clearSearchFocus = () => {
    cyRef.current?.elements().removeClass('search-match');
    containerRef.current?.removeAttribute('data-search-match');
    setSearchStatus('');
  };
  const clearSearch = () => {
    clearSearchFocus();
    setSearchQuery('');
    cyRef.current?.fit(undefined, 42);
  };
  const toggleTeam = (team: string) => {
    clearSearchFocus();
    setSelectedTeamsByArrangement((current) => ({
      ...current,
      [arrangement]: current[arrangement].includes(team)
        ? current[arrangement].filter((item) => item !== team)
        : [...current[arrangement], team],
    }));
  };
  const toggleProtocol = (protocol: Protocol) => {
    clearSearchFocus();
    setSelectedProtocols((current) =>
      current.includes(protocol)
        ? current.filter((item) => item !== protocol)
        : [...current, protocol],
    );
  };
  const focusSearchMatch = (selectedQuery = searchQuery) => {
    const query = selectedQuery.trim().toLocaleLowerCase();
    const match = searchOptions.find(
      (option) => option.label.toLocaleLowerCase() === query,
    );
    const cy = cyRef.current;
    if (!match || !cy) {
      setSearchStatus(query ? 'No visible match.' : 'Enter an exact name.');
      return;
    }
    const node = cy.getElementById(match.id);
    cy.elements().removeClass('search-match');
    node.addClass('search-match');
    containerRef.current?.setAttribute('data-search-match', match.id);
    cy.animate({ fit: { eles: node, padding: 120 }, duration: 350 });
    setSearchStatus(`Focused ${match.label}.`);
  };

  useEffect(() => {
    const proposalRevision = document.optimization?.proposalRevision ?? null;
    if (proposalRevision && proposalRevision !== proposalRevisionRef.current) {
      proposalRevisionRef.current = proposalRevision;
      const frame = requestAnimationFrame(() => {
        setArrangement('to-be');
        setSearchQuery('');
        setSearchStatus('');
      });
      return () => cancelAnimationFrame(frame);
    }
    proposalRevisionRef.current = proposalRevision;
  }, [document.optimization?.proposalRevision]);

  useEffect(() => {
    if (!hasTeams || !containerRef.current) return;

    const cachedLayout = layoutCacheRef.current.get(layoutCacheKey);
    containerRef.current.dataset.layoutSource = cachedLayout
      ? 'cache'
      : 'calculated';
    const statusFrame = cachedLayout
      ? null
      : requestAnimationFrame(() => {
          setStatus('layout');
          setError('');
        });
    const layoutNodes = projection.elements
      .filter((element) => element.group === 'nodes')
      .map((element) => ({
        id: String(element.data.id),
        width: Number(element.data.diameter),
        height: Number(element.data.diameter),
      }))
      .sort((left, right) => left.id.localeCompare(right.id));
    const layoutEdges = projection.elements
      .filter((element) => element.group === 'edges')
      .map((element) => ({
        id: String(element.data.id),
        source: String(element.data.source),
        target: String(element.data.target),
      }))
      .sort((left, right) => left.id.localeCompare(right.id));
    const initialPositions =
      cachedLayout?.positions ??
      (dense
        ? denseDependencyLayout(
            layoutNodes.map((node) => node.id),
            layoutEdges,
          )
        : null);
    const cachedRoutes = new Map(
      cachedLayout?.routes.map((route) => [route.id, route]) ?? [],
    );
    const cy = cytoscape({
      container: containerRef.current,
      elements: projection.elements.map((element) => {
        if (element.group === 'nodes' && initialPositions)
          return {
            ...element,
            position: initialPositions[String(element.data.id)],
          };
        const cachedRoute = cachedRoutes.get(String(element.data.id));
        return cachedRoute
          ? {
              ...element,
              data: {
                ...element.data,
                routeWeights: cachedRoute.weights,
                routeDistances: cachedRoute.distances,
              },
            }
          : element;
      }),
      layout: { name: 'preset' },
      minZoom: 0.15,
      maxZoom: 3,
      boxSelectionEnabled: false,
      autoungrabify: true,
      style: [
        {
          selector: 'node',
          style: {
            width: (element: SingularElementArgument) =>
              `${Number(element.data('diameter'))}px`,
            height: (element: SingularElementArgument) =>
              `${Number(element.data('diameter'))}px`,
            shape: 'ellipse',
            label: 'data(label)',
            'background-color': 'data(color)',
            color: '#ffffff',
            'font-size': 13,
            'font-weight': 600,
            'text-halign': 'center',
            'text-valign': 'center',
            'text-wrap': (element: SingularElementArgument) =>
              element.data('applicationCount') === undefined
                ? 'ellipsis'
                : 'wrap',
            'text-max-width': (element: SingularElementArgument) =>
              `${Number(element.data('diameter')) - 20}px`,
            'border-width': 2,
            'border-color': '#ffffff',
          },
        },
        {
          selector: 'edge',
          style: {
            width: (element: SingularElementArgument) =>
              Number(element.data('width') ?? 3),
            'curve-style': 'segments',
            'segment-weights': (element) =>
              element.data('routeWeights') as number[],
            'segment-distances': (element) =>
              element.data('routeDistances') as number[],
            'line-fill': 'linear-gradient',
            'line-gradient-stop-colors': (element) => [
              String(element.data('sourceColor')),
              String(element.data('targetColor')),
            ],
            'line-gradient-stop-positions': [0, 100],
            'target-arrow-shape': 'triangle',
            'target-arrow-color': 'data(targetColor)',
            'arrow-scale': 1.2,
            opacity: 0.86,
          },
        },
        { selector: 'edge.route-muted', style: { opacity: 0.08 } },
        { selector: '.graph-muted', style: { opacity: 0.1 } },
        {
          selector: 'edge.route-focused',
          style: {
            width: (element: SingularElementArgument) =>
              Math.max(6, Number(element.data('width') ?? 3) + 3),
            opacity: 1,
            'z-index': 999,
          },
        },
        {
          selector: 'edge.route-neighborhood',
          style: {
            width: (element: SingularElementArgument) =>
              Math.max(5, Number(element.data('width') ?? 3) + 2),
            opacity: 1,
            'z-index': 998,
          },
        },
        {
          selector: 'node.node-focused',
          style: { opacity: 1, 'border-width': 5, 'z-index': 999 },
        },
        {
          selector: 'node.search-match',
          style: {
            opacity: 1,
            'border-width': 7,
            'border-color': '#f59e0b',
            'z-index': 1000,
          },
        },
        { selector: 'node:active', style: { 'overlay-opacity': 0 } },
      ],
    });
    cyRef.current = cy;
    let pinnedNodeId: string | null = null;
    let pinnedZoomMode: PinnedZoomMode = 'neighborhood';
    let viewportCaptureTimer: number | null = null;

    const captureViewport = () => {
      viewportRef.current = {
        zoom: cy.zoom(),
        pan: { ...cy.pan() },
        pinnedNodeId,
        pinnedZoomMode,
      };
    };

    const showTooltip = (kind: TooltipKind) => (event: EventObject) => {
      const position =
        event.renderedPosition ?? event.target.renderedPosition();
      setTooltip({
        kind,
        x: position.x + 18,
        y: position.y + 18,
        data: event.target.data() as TooltipData,
      });
    };
    const hideTooltip = () => setTooltip(null);
    const exposeViewport = () => {
      if (!containerRef.current) return;
      const pan = cy.pan();
      containerRef.current.dataset.zoom = cy.zoom().toFixed(4);
      containerRef.current.dataset.panX = pan.x.toFixed(2);
      containerRef.current.dataset.panY = pan.y.toFixed(2);
    };
    const restoreViewport = () => {
      const viewport = viewportRef.current;
      if (!viewport) {
        exposeViewport();
        return;
      }
      cy.viewport({ zoom: viewport.zoom, pan: viewport.pan });
      const pinnedNode = viewport.pinnedNodeId
        ? cy.getElementById(viewport.pinnedNodeId)
        : null;
      if (pinnedNode?.nonempty()) {
        pinnedNodeId = pinnedNode.id();
        pinnedZoomMode = viewport.pinnedZoomMode;
        focusGraphNeighborhood(
          cy,
          pinnedNode,
          containerRef.current ?? undefined,
        );
        containerRef.current?.setAttribute(
          'data-viewport-focus',
          pinnedNode.id(),
        );
        containerRef.current?.setAttribute('data-pinned-node', pinnedNode.id());
        containerRef.current?.setAttribute(
          'data-pinned-zoom-mode',
          pinnedZoomMode,
        );
      }
      exposeViewport();
    };
    cy.on('mouseover', 'node', (event) => {
      if (!pinnedNodeId)
        focusGraphNeighborhood(
          cy,
          event.target,
          containerRef.current ?? undefined,
        );
      showTooltip(level === 'applications' ? 'application' : 'team')(event);
    });
    cy.on('mouseover', 'edge', (event) => {
      if (!pinnedNodeId) {
        cy.edges().addClass('route-muted');
        event.target.removeClass('route-muted').addClass('route-focused');
        containerRef.current?.setAttribute(
          'data-focused-edge',
          String(event.target.id()),
        );
      }
      showTooltip(
        level === 'applications' ? 'dependency' : 'aggregated-dependency',
      )(event);
    });
    cy.on('mouseout', 'node', () => {
      if (!pinnedNodeId)
        clearGraphNeighborhoodFocus(cy, containerRef.current ?? undefined);
      hideTooltip();
    });
    cy.on('mouseout', 'edge', () => {
      if (!pinnedNodeId) {
        cy.edges().removeClass('route-muted route-focused');
        containerRef.current?.removeAttribute('data-focused-edge');
      }
      hideTooltip();
    });
    cy.on('tap', 'node', (event) => {
      const node = event.target;
      pinnedZoomMode = nextPinnedZoomMode(
        pinnedNodeId,
        node.id(),
        pinnedZoomMode,
      );
      pinnedNodeId = node.id();
      clearGraphNeighborhoodFocus(cy, containerRef.current ?? undefined);
      cy.edges().removeClass('route-muted route-focused');
      containerRef.current?.removeAttribute('data-focused-edge');
      focusGraphNeighborhood(cy, node, containerRef.current ?? undefined);
      containerRef.current?.setAttribute('data-viewport-focus', node.id());
      containerRef.current?.setAttribute('data-pinned-node', node.id());
      containerRef.current?.setAttribute(
        'data-pinned-zoom-mode',
        pinnedZoomMode,
      );
      cy.animate({
        fit: {
          eles: pinnedZoomMode === 'node' ? node : node.closedNeighborhood(),
          padding: pinnedZoomMode === 'node' ? 120 : 90,
        },
        duration: 350,
      });
      if (viewportCaptureTimer !== null)
        window.clearTimeout(viewportCaptureTimer);
      viewportCaptureTimer = window.setTimeout(captureViewport, 400);
    });
    cy.on('tap', (event) => {
      if (event.target !== cy && event.target.isNode?.()) return;
      pinnedNodeId = null;
      pinnedZoomMode = 'neighborhood';
      clearGraphNeighborhoodFocus(cy, containerRef.current ?? undefined);
      cy.edges().removeClass('route-muted route-focused');
      containerRef.current?.removeAttribute('data-focused-edge');
      containerRef.current?.removeAttribute('data-pinned-node');
      containerRef.current?.removeAttribute('data-pinned-zoom-mode');
    });
    cy.on('pan zoom', () => {
      hideTooltip();
      exposeViewport();
    });
    exposeViewport();

    const token = ++tokenRef.current;
    const worker = initialPositions
      ? null
      : new Worker(new URL('./layoutWorker.ts', import.meta.url), {
          type: 'module',
        });
    if (worker)
      worker.onmessage = (
        event: MessageEvent<{
          token: number;
          positions?: Record<string, { x: number; y: number }>;
          error?: string;
        }>,
      ) => {
        if (event.data.token !== token || token !== tokenRef.current) return;
        if (event.data.error || !event.data.positions) {
          setError(
            event.data.error ?? 'The graph layout could not be calculated.',
          );
          setStatus('error');
          return;
        }
        const positions = event.data.positions;
        const routes =
          cy.edges().length <= 500
            ? planEdgeRoutes(
                positions,
                cy.edges().map((edge) => ({
                  id: edge.id(),
                  source: String(edge.data('source')),
                  target: String(edge.data('target')),
                  parallelIndex: Number(edge.data('parallelIndex')),
                })),
                Object.fromEntries(
                  cy
                    .nodes()
                    .map((node) => [
                      node.id(),
                      Number(node.data('diameter')) / 2,
                    ]),
                ),
              )
            : [];
        cy.batch(() => {
          for (const [id, position] of Object.entries(positions))
            cy.getElementById(id).position(position);
          for (const route of routes)
            cy.getElementById(route.id).data({
              routeWeights: route.weights,
              routeDistances: route.distances,
            });
        });
        cy.fit(undefined, 42);
        restoreViewport();
        layoutCacheRef.current.set(layoutCacheKey, { positions, routes });
        setLayoutFingerprint(
          JSON.stringify(
            Object.entries(positions).sort(([left], [right]) =>
              left.localeCompare(right),
            ),
          ),
        );
        requestAnimationFrame(() => setStatus('ready'));
      };
    if (worker)
      worker.onerror = (event) => {
        setError(
          event.message
            ? `The graph layout worker failed: ${event.message}`
            : 'The graph layout worker could not be started.',
        );
        setStatus('error');
      };
    if (initialPositions) {
      cy.fit(undefined, 42);
      restoreViewport();
      if (!cachedLayout)
        layoutCacheRef.current.set(layoutCacheKey, {
          positions: initialPositions,
          routes: [],
        });
      requestAnimationFrame(() => {
        setLayoutFingerprint(
          JSON.stringify(
            Object.entries(initialPositions).sort(([left], [right]) =>
              left.localeCompare(right),
            ),
          ),
        );
        setStatus('ready');
      });
    } else
      worker?.postMessage({ token, nodes: layoutNodes, edges: layoutEdges });

    const container = containerRef.current;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = container.getBoundingClientRect();
      cy.zoom({
        level: clampZoom(cy.zoom() * (event.deltaY < 0 ? 1.12 : 0.89)),
        renderedPosition: {
          x: event.clientX - rect.left,
          y: event.clientY - rect.top,
        },
      });
      captureViewport();
    };
    let middleDrag: { x: number; y: number } | null = null;
    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 1) return;
      event.preventDefault();
      middleDrag = { x: event.clientX, y: event.clientY };
    };
    const onMouseMove = (event: MouseEvent) => {
      if (!middleDrag) return;
      cy.panBy({
        x: event.clientX - middleDrag.x,
        y: event.clientY - middleDrag.y,
      });
      captureViewport();
      middleDrag = { x: event.clientX, y: event.clientY };
    };
    const onMouseUp = (event: MouseEvent) => {
      if (event.button === 1) middleDrag = null;
    };
    const preventAuxClick = (event: MouseEvent) => {
      if (event.button === 1) event.preventDefault();
    };
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('auxclick', preventAuxClick);

    return () => {
      if (!viewportRef.current) captureViewport();
      if (viewportCaptureTimer !== null)
        window.clearTimeout(viewportCaptureTimer);
      tokenRef.current += 1;
      if (statusFrame !== null) cancelAnimationFrame(statusFrame);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('auxclick', preventAuxClick);
      worker?.terminate();
      cy.destroy();
      cyRef.current = null;
    };
  }, [dense, hasTeams, layoutCacheKey, level, projection.elements]);

  if (!hasTeams) {
    return (
      <section className="graph-empty" aria-labelledby="empty-graph-title">
        <p className="eyebrow">AS-IS application graph</p>
        <h1 id="empty-graph-title">Your graph needs applications.</h1>
        <p>Create the information that Conwaze needs to draw your graph:</p>
        <ol className="graph-empty-steps">
          <li>Teams that own applications</li>
          <li>Applications assigned to those teams</li>
          <li>Directed dependencies between applications</li>
        </ol>
        <div className="graph-empty-actions">
          <button type="button" onClick={onOpenLandscape}>
            Create a landscape
          </button>
          <button type="button" onClick={onImport}>
            Import landscape
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className="graph-workspace"
      aria-label={`${arrangement === 'as-is' ? 'AS-IS' : 'TO-BE'} ${level === 'applications' ? 'application' : 'team'} graph`}
      data-graph-level={level}
      data-node-count={
        projection.elements.filter((element) => element.group === 'nodes')
          .length
      }
      data-edge-count={
        projection.elements.filter((element) => element.group === 'edges')
          .length
      }
      data-layout-status={status}
      data-layout-fingerprint={layoutFingerprint}
      data-proposal-revision={document.optimization?.proposalRevision}
      data-team-memberships={JSON.stringify(
        [...arrangementProjectionDocument.asIs.assignments].sort(
          (left, right) => left.application.localeCompare(right.application),
        ),
      )}
    >
      <div
        ref={containerRef}
        className="graph-canvas"
        data-testid="graph-canvas"
      />
      {level === 'applications' && !hasApplications && (
        <div className="graph-perspective-empty">
          No applications yet. Switch to Teams to view empty teams.
        </div>
      )}
      {status === 'layout' && (
        <div
          className="graph-loading"
          role="status"
          aria-label="Graph layout progress"
        >
          <span aria-hidden="true" />
          Arranging graph…
        </div>
      )}
      {status === 'error' && (
        <div className="graph-status graph-error" role="alert">
          <strong>Graph unavailable</strong>
          <span>{error}</span>
        </div>
      )}
      <aside className="graph-controls" aria-label="Graph controls">
        <button
          type="button"
          className="text-button graph-hide-controls"
          onClick={() => setControlsVisible((visible) => !visible)}
        >
          {controlsVisible ? 'Hide controls' : 'Show controls'}
        </button>
        <div className="graph-control-row">
          <div className="graph-switch-with-help">
            <div className="graph-level-switch" aria-label="Graph arrangement">
              <button
                type="button"
                className={arrangement === 'as-is' ? 'active' : ''}
                aria-pressed={arrangement === 'as-is'}
                onClick={() => {
                  setArrangement('as-is');
                  setSearchQuery('');
                  setSearchStatus('');
                }}
              >
                AS-IS
              </button>
              <button
                type="button"
                disabled={!document.toBe}
                className={arrangement === 'to-be' ? 'active' : ''}
                aria-pressed={arrangement === 'to-be'}
                onClick={() => {
                  setArrangement('to-be');
                  setSearchQuery('');
                  setSearchStatus('');
                }}
              >
                TO-BE
              </button>
            </div>
            <HelpTip label="About TO-BE arrangement">
              {document.toBe
                ? 'Switch between the current and preliminary proposed arrangements.'
                : 'Generate a preliminary proposal from the proposal panel.'}
            </HelpTip>
          </div>
          <div className="graph-level-switch" aria-label="Graph level">
            <button
              type="button"
              className={level === 'applications' ? 'active' : ''}
              aria-pressed={level === 'applications'}
              onClick={() => {
                setLevel('applications');
                onLevelChange?.('applications');
                setSearchQuery('');
                setSearchStatus('');
              }}
            >
              Applications
            </button>
            <button
              type="button"
              className={level === 'teams' ? 'active' : ''}
              aria-pressed={level === 'teams'}
              onClick={() => {
                setLevel('teams');
                onLevelChange?.('teams');
                setSearchQuery('');
                setSearchStatus('');
              }}
            >
              Teams
            </button>
          </div>
          <button
            type="button"
            onClick={() => zoomBy(0.83)}
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.2)}
            aria-label="Zoom in"
          >
            +
          </button>
          <button type="button" onClick={fit}>
            Fit
          </button>
        </div>
        {controlsVisible && (
          <>
            <div className="graph-exploration-controls">
              <div className="graph-search">
                <SearchableChooser
                  id="graph-search"
                  label={`Find ${level === 'applications' ? 'application' : 'team'}`}
                  value={searchQuery}
                  options={searchOptions.map((option) => option.label)}
                  placeholder={`Choose ${level === 'applications' ? 'application' : 'team'}`}
                  listPlacement="up"
                  onChange={(value) => {
                    setSearchQuery(value);
                    focusSearchMatch(value);
                  }}
                />
                {searchStatus && (
                  <span className="graph-search-status" role="status">
                    {searchStatus}
                  </span>
                )}
                {searchQuery && (
                  <button
                    type="button"
                    className="text-button graph-clear-search"
                    onClick={clearSearch}
                  >
                    Clear find
                  </button>
                )}
              </div>
            </div>
            <section className="graph-filter-panel" aria-label="Graph filters">
              <div className="graph-filter-heading">
                <div>
                  <strong>Filters</strong>
                  <span>Selections combine to create a smaller subgraph.</span>
                </div>
                {selectedTeams.length + selectedProtocols.length > 0 && (
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => {
                      clearSearchFocus();
                      setSelectedTeamsByArrangement((current) => ({
                        ...current,
                        [arrangement]: [],
                      }));
                      setSelectedProtocols([]);
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>
              <div className="graph-filter-groups">
                <fieldset>
                  <legend>
                    Teams
                    <span>
                      {selectedTeams.length
                        ? `${selectedTeams.length} selected`
                        : 'All teams'}
                    </span>
                  </legend>
                  <div>
                    {teamLegend(arrangementProjectionDocument).map((team) => (
                      <label key={team.name}>
                        <input
                          type="checkbox"
                          checked={selectedTeams.includes(team.name)}
                          onChange={() => toggleTeam(team.name)}
                        />
                        <i
                          className="team-color"
                          style={{ backgroundColor: team.color }}
                          aria-hidden="true"
                        />
                        {team.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    Protocols
                    <span>
                      {selectedProtocols.length
                        ? `${selectedProtocols.length} selected`
                        : 'All protocols'}
                    </span>
                  </legend>
                  <div>
                    {PROTOCOLS.map((protocol) => (
                      <label key={protocol}>
                        <input
                          type="checkbox"
                          checked={selectedProtocols.includes(protocol)}
                          onChange={() => toggleProtocol(protocol)}
                        />
                        {protocolLabel(protocol)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </section>
          </>
        )}
      </aside>
      {tooltip && <GraphTooltip tooltip={tooltip} />}
    </section>
  );
}

function GraphTooltip({ tooltip }: { tooltip: TooltipState }) {
  const style = { left: tooltip.x, top: tooltip.y };
  if (tooltip.kind === 'application') {
    const data = tooltip.data as ApplicationNodeData;
    return (
      <div className="graph-tooltip" style={style} role="tooltip">
        <strong>{data.label}</strong>
        <span>Team: {data.team}</span>
        {data.description && <span>{data.description}</span>}
        <span>
          Inbound: {data.inbound} · Outbound: {data.outbound}
        </span>
      </div>
    );
  }
  if (tooltip.kind === 'team') {
    const data = tooltip.data as TeamNodeData;
    return (
      <div className="graph-tooltip" style={style} role="tooltip">
        <strong>{data.team}</strong>
        <span>
          {data.applicationCount}{' '}
          {data.applicationCount === 1 ? 'application' : 'applications'}
        </span>
        <span>
          Applications:{' '}
          {data.applications.length ? data.applications.join(', ') : 'None'}
        </span>
        <span>
          Cross-team inbound: {data.inbound} · outbound: {data.outbound}
        </span>
        <span>Internal dependencies: {data.internal}</span>
      </div>
    );
  }
  if (tooltip.kind === 'aggregated-dependency') {
    const data = tooltip.data as AggregatedTeamEdgeData;
    return (
      <div className="graph-tooltip" style={style} role="tooltip">
        <strong>
          {data.sourceTeam} → {data.targetTeam}
        </strong>
        <span>
          {data.dependencyCount}{' '}
          {data.dependencyCount === 1 ? 'dependency' : 'dependencies'}
        </span>
        <span>
          Protocols:{' '}
          {data.protocols
            .map((item) => `${protocolLabel(item.protocol)}: ${item.count}`)
            .join(' · ')}
        </span>
      </div>
    );
  }
  const data = tooltip.data as DependencyEdgeData;
  return (
    <div className="graph-tooltip" style={style} role="tooltip">
      <strong>{data.label}</strong>
      <span>
        {data.source} → {data.target}
      </span>
      <span>Protocol: {protocolLabel(data.protocol as Protocol)}</span>
      {data.description && <span>{data.description}</span>}
      {data.frequency && <span>Frequency: {data.frequency}</span>}
    </div>
  );
}
