import { validateIncidentForm, type IncidentDraft } from './incidentFormValidation';

function makeDraft(overrides: Partial<IncidentDraft> = {}): IncidentDraft {
  return {
    category: 'Hazard',
    severity: 'Medium',
    description: 'Loose rock on the haul road shoulder.',
    ...overrides,
  };
}

describe('validateIncidentForm', () => {
  it('returns no errors for a fully valid draft', () => {
    expect(validateIncidentForm(makeDraft())).toEqual({});
  });

  it('flags a missing category', () => {
    const errors = validateIncidentForm(makeDraft({ category: null }));

    expect(errors.category).toBe('Select a category');
    expect(errors.severity).toBeUndefined();
    expect(errors.description).toBeUndefined();
  });

  it('flags a missing severity', () => {
    const errors = validateIncidentForm(makeDraft({ severity: null }));

    expect(errors.severity).toBe('Select a severity');
  });

  it('flags an empty description', () => {
    const errors = validateIncidentForm(makeDraft({ description: '' }));

    expect(errors.description).toBe('Enter what happened');
  });

  it('treats a whitespace-only description as empty', () => {
    const errors = validateIncidentForm(makeDraft({ description: '   ' }));

    expect(errors.description).toBe('Enter what happened');
  });

  it('flags all three fields at once', () => {
    const errors = validateIncidentForm(
      makeDraft({ category: null, severity: null, description: '' }),
    );

    expect(errors).toEqual({
      category: 'Select a category',
      severity: 'Select a severity',
      description: 'Enter what happened',
    });
  });
});
