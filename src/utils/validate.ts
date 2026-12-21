import { PresentationSchema } from "@/schemas/presentation";

type ValidationResult = 
  | { ok: true; data: ReturnType<typeof PresentationSchema.parse> }
  | { ok: false; errors: string[] }

export function validatePresentation(data: unknown): ValidationResult {
    const result = PresentationSchema.safeParse(data);
    if (result.success) return { ok: true, data: result.data };

    const errors: string[] = result.error.issues.map(issue => {
        const path = issue.path.map(p => String(p)).join('.');
        return path ? `${path}: ${issue.message}` : issue.message;
    });

    return { ok: false, errors };
}