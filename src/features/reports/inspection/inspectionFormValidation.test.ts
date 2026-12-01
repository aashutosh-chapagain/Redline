import { validateInspectionForm, type InspectionDraft } from './inspectionFormValidation';

function makeDraft(overrides: Partial<InspectionDraft> = {}): InspectionDraft {
  return {
    area: 'Crusher area',
    inspectionResult: 'no_issues',
    ...overrides,
  };
}

describe('validateInspectionForm', () => {
  it('returns no errors for a fully valid draft', () => {
    expect(validateInspectionForm(makeDraft())).toEqual({});
  });

  it('flags a missing area', () => {
    const errors = validateInspectionForm(makeDraft({ area: '' }));

    expect(errors.area).toBe('Enter the area inspected');
    expect(errors.inspectionResult).toBeUndefined();
  });

  it('treats a whitespace-only area as empty', () => {
    const errors = validateInspectionForm(makeDraft({ area: '   ' }));

    expect(errors.area).toBe('Enter the area inspected');
  });

  it('flags a missing result', () => {
    const errors = validateInspectionForm(makeDraft({ inspectionResult: null }));

    expect(errors.inspectionResult).toBe('Select a result');
  });

  it('flags both fields at once', () => {
    const errors = validateInspectionForm(makeDraft({ area: '', inspectionResult: null }));

    expect(errors).toEqual({
      area: 'Enter the area inspected',
      inspectionResult: 'Select a result',
    });
  });
});
