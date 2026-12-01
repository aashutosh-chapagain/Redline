import { isEditable } from './statusDisplay';

describe('isEditable', () => {
  it('allows editing drafts, queued, and failed reports', () => {
    expect(isEditable('draft')).toBe(true);
    expect(isEditable('queued')).toBe(true);
    expect(isEditable('failed')).toBe(true);
  });

  it('blocks editing syncing and synced reports', () => {
    expect(isEditable('syncing')).toBe(false);
    expect(isEditable('synced')).toBe(false);
  });
});
