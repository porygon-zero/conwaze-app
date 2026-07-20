import { describe, expect, it } from 'vitest';
import {
  DomainError,
  addTeam,
  deleteApplication,
  deleteTeam,
  renameTeam,
  saveApplication,
  saveDependency,
} from './commands';
import { emptyLandscape } from './model';

function landscapeWithApplications() {
  let document = addTeam(emptyLandscape(), 'Orders');
  document = addTeam(document, 'Payments');
  document = saveApplication(document, null, { name: 'Order API' }, 'Orders');
  document = saveApplication(
    document,
    null,
    { name: 'Payment API' },
    'Payments',
  );
  return document;
}

describe('Landscape Modelling commands', () => {
  it('prevents duplicate teams and occupied team deletion', () => {
    const document = landscapeWithApplications();
    expect(() => addTeam(document, 'Orders')).toThrow(DomainError);
    expect(() => deleteTeam(document, 'Orders')).toThrow(
      /still owns applications/,
    );
  });

  it('renames teams in assignments', () => {
    const renamed = renameTeam(
      landscapeWithApplications(),
      'Orders',
      'Commerce',
    );
    expect(renamed.asIs.assignments).toContainEqual({
      application: 'Order API',
      team: 'Commerce',
    });
  });

  it('renames applications in dependency endpoints and assignments', () => {
    let document = landscapeWithApplications();
    document = saveDependency(document, null, {
      id: 'dep-1',
      name: 'Charge',
      source: 'Order API',
      target: 'Payment API',
      protocol: 'HTTP/REST',
    });
    document = saveApplication(
      document,
      'Payment API',
      { name: 'Billing API' },
      'Payments',
    );
    expect(document.landscape.dependencies[0].target).toBe('Billing API');
    expect(document.asIs.assignments[1].application).toBe('Billing API');
  });

  it('cascades dependencies when an application is deleted', () => {
    let document = landscapeWithApplications();
    document = saveDependency(document, null, {
      id: 'dep-1',
      name: 'Charge',
      source: 'Order API',
      target: 'Payment API',
      protocol: 'HTTP/REST',
    });
    document = deleteApplication(document, 'Payment API');
    expect(document.landscape.dependencies).toHaveLength(0);
    expect(document.asIs.assignments).toHaveLength(1);
  });

  it('allows parallel dependencies and rejects self-dependencies', () => {
    let document = landscapeWithApplications();
    const dependency = {
      name: 'Charge',
      source: 'Order API',
      target: 'Payment API',
      protocol: 'HTTP/REST' as const,
    };
    document = saveDependency(document, null, { ...dependency, id: 'dep-1' });
    document = saveDependency(document, null, { ...dependency, id: 'dep-2' });
    expect(document.landscape.dependencies).toHaveLength(2);
    expect(() =>
      saveDependency(document, null, {
        ...dependency,
        id: 'dep-3',
        target: 'Order API',
      }),
    ).toThrow(/cannot depend on itself/);
  });
});
