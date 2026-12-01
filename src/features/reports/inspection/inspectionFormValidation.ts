import { INSPECTION_RESULTS, type InspectionResult } from '@/db/types';
import { z } from 'zod';

const inspectionFormSchema = z.object({
  area: z.string().trim().min(1, 'Enter the area inspected'),
  inspectionResult: z.enum(INSPECTION_RESULTS, 'Select a result'),
});

export type InspectionDraft = {
  area: string;
  inspectionResult: InspectionResult | null;
};

export type InspectionFormErrors = Partial<Record<'area' | 'inspectionResult', string>>;

export function validateInspectionForm(draft: InspectionDraft): InspectionFormErrors {
  const result = inspectionFormSchema.safeParse(draft);
  if (result.success) {
    return {};
  }

  const errors: InspectionFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !(field in errors)) {
      errors[field as keyof InspectionFormErrors] = issue.message;
    }
  }
  return errors;
}
