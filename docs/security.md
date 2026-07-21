# Security and privacy

## Increment 1 threat model

Conwaze is a single-user, stateless, local application. The browser holds landscape data in memory and sends import candidates only to the local validation API. The web gateway is the sole host-exposed service and binds to `127.0.0.1`; the API is reachable only on the private Compose network. There is no authentication because remote or multi-user exposure is outside the approved architecture.

Landscape names, descriptions, ownership, and dependency details may be commercially sensitive. Treat exported JSON as confidential architecture information. On import, the complete candidate document is transmitted to the local validation API inside the Docker deployment. Conwaze does not persist it, transmit it to an external service in the supplied local setup, or include request bodies in application logs.

## Controls

- Production containers run as non-root users with read-only filesystems, all Linux capabilities dropped, and `no-new-privileges` enabled.
- Host exposure is loopback-only. Base images and package dependencies are version/digest locked.
- The gateway limits request bodies to 1 MiB, applies a short body timeout, hides its version, and sends CSP, content-type, referrer, framing, and browser-permission restrictions.
- JSON is parsed and then checked against a closed versioned schema and domain invariants before replacing browser state.
- React escapes rendered names and descriptions. No raw HTML, dynamic code execution, cookies, browser persistence, telemetry, analytics, or remote logging is used.
- Example and test data are fictional. Secrets and production data must not be committed in source, fixtures, exported test artifacts, or logs.

## Increment 1 security gate

Completed 2026-07-20:

- Secret-pattern review: no credentials or private keys detected; documentation-only uses of the words “secret” and “security” were reviewed as false positives.
- Frontend and Playwright dependency audit: zero known npm vulnerabilities reported.
- Python environment consistency: `pip check` passed. A dedicated Python CVE scanner and container-image CVE scanner were not available locally; digest locking and minimal runtime images reduce but do not eliminate this residual supply-chain risk.
- Browser injection review: no raw HTML insertion, dynamic evaluation, cookies, or browser storage found.
- Deployment review: loopback binding, private API network, non-root users, read-only filesystems, bounded temporary storage, dropped capabilities, and security headers verified.

## Increment 2 security scope

The graph adds Cytoscape, Dagre, a same-origin worker asset, canvas rendering, geometric edge routing, and hover tooltips. Landscape content remains in browser memory and is never sent anywhere beyond the existing local validation API. Labels and descriptions enter Cytoscape as text data and React tooltips as escaped text; no HTML interpretation or dynamic code evaluation is introduced. CSP states `worker-src 'self'` explicitly.

## Increment 2 security gate

Self-verified on 2026-07-20:

- Frontend and Playwright npm audits reported zero known vulnerabilities; Python `pip check` reported no broken requirements.
- Credential/private-key pattern scan found no matches. The unsafe API and remote URL scan found only the expected private-network API proxy URL.
- Production Firefox loaded the layout worker from the same origin under CSP and made the graph interactive without a remote runtime asset.
- Application/dependency values remain text in Cytoscape data and escaped React tooltips; visual inspection verified hover rendering without an HTML insertion path.
- Effective Compose configuration retains loopback-only exposure, read-only containers, dropped capabilities, and `no-new-privileges`; production headers include explicit `worker-src 'self'`, nosniff, no-referrer, framing restriction, and disabled browser permissions.
- Dedicated Python and container-image CVE scanners remain the previously accepted local residual risk.
- The UAT correction was re-gated: both npm audits remained at zero known vulnerabilities, Python consistency passed, the secret scan found no matches, hardened Compose settings and production headers remained effective, and Firefox reported no console error during visual inspection.
- The guided Data correction adds only local presentation state and escaped React help text. Help uses no raw HTML, external assets, telemetry, or persistence; keyboard focus and pointer hover expose the same static content. Repeated dependency, injection, browser-console, and container checks found no new security or privacy path.
- Permanent Home and notification timers add only local presentation state. Removing export fingerprints and `beforeunload` interception reduces retained metadata and browser event handling. Home now states the privacy-relevant limitation directly: landscape data is ephemeral, exported files may be sensitive, and Conwaze cannot verify browser download completion.
- Application-neighborhood hover uses only existing in-memory graph identifiers and temporary Cytoscape classes. It adds no persistence, external requests, HTML interpretation, logging, or new sensitive-data exposure; tooltip content remains React-rendered and escaped.

## Increment 3 security scope

The AS-IS team perspective is a deterministic in-browser projection of the existing landscape. It creates no new storage, API, worker origin, dependency, import field, or network path. Team/application names and computed counts remain Cytoscape text data or React-rendered escaped tooltip text. Aggregation, protocol summaries, node sizing, and hover classes operate only on the already validated in-memory document. The shared worker receives generated identifiers, dimensions, and projected endpoints; it receives no descriptions or frequency values.

## Increment 3 security gate

Self-verified on 2026-07-21:

- Frontend and Playwright npm audits reported zero known vulnerabilities; Python `pip check` reported no broken requirements.
- The credential/private-key pattern scan found no matches. No raw HTML path, external asset, persistence, telemetry, logging, schema/API change, or new dependency was introduced.
- Production Firefox loaded and switched both projections without console-visible failure; team values remained text in Cytoscape and escaped React tooltip content.
- Effective Compose configuration retains loopback-only exposure, the private API network, read-only filesystems, dropped capabilities, `no-new-privileges`, and bounded temporary storage.
- Production responses retain same-origin CSP including `worker-src 'self'`, `nosniff`, no-referrer, frame restrictions, and disabled camera/geolocation/microphone permissions.
- Dedicated Python and container-image CVE scanners remain the previously accepted local residual risk.

## Residual risks and future gates

- Local malware or another process running as the same user can potentially access browser memory or exported files; this is outside the web application trust boundary.
- Exported JSON protection is the user’s responsibility after download.
- A hosted or multi-user deployment requires a new threat model covering TLS, authentication, authorization, tenant isolation, CSRF, rate limiting, persistent data, secret management, audit logging, monitoring, and incident response.
- Before hosted analysis is designed, evaluate browser-only processing and explicit anonymization/pseudonymization of graph snapshots so application names, descriptions, endpoint details, and other identifying metadata are not sent by default. Document residual re-identification risk and obtain informed user consent for any transmission.
- Add automated Python and container-image CVE scanning when CI is introduced. Blocking severity and exception/expiry policy must be agreed before hosted deployment.
