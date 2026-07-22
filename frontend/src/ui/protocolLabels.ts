import type { Protocol } from '../domain/model';

const PROTOCOL_LABELS: Partial<Record<Protocol, string>> = {
  'HTTP/REST': 'REST (HTTP)',
  'GraphQL/HTTP': 'GraphQL (HTTP)',
  'SOAP/HTTP': 'SOAP (HTTP)',
};

export const protocolLabel = (protocol: Protocol) =>
  PROTOCOL_LABELS[protocol] ?? protocol;
