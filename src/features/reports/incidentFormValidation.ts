import { INCIDENT_CATEGORIES, SEVERITIES, type IncidentCategory, type Severity } from '@/db/types';
import { z } from 'zod';

const incidentFormSchema = z.object({
  category: z.enum(INCIDENT_CATEGORIES, 'Select a category'),
  severity: z.enum(SEVERITIES, 'Select a severity'),
  description: z.string().trim().min(1, 'Enter what happened'),
});

export type IncidentDraft = {
  category: IncidentCategory | null;
  severity: Severity | null;
  description: string;
};

export type IncidentFormErrors = Partial<Record<'category' | 'severity' | 'description', string>>;

export function validateIncidentForm(draft: IncidentDraft): IncidentFormErrors {
  const result = incidentFormSchema.safeParse(draft);
  if (result.success) {
    return {};
  }

  const errors: IncidentFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !(field in errors)) {
      errors[field as keyof IncidentFormErrors] = issue.message;
    }
  }
  return errors;
}
