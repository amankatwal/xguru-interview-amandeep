import { z } from "zod";
import type { FieldErrors } from "@/lib/utils/errors";

export type ValidationResult<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      fieldErrors: FieldErrors;
      issues: z.core.$ZodIssue[];
    };

/**
 * Converts Zod 4 validation issues into a Record<field, string[]> map
 * without duplicating identical messages on the same field.
 */
export function formatZodFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const key =
      issue.path.length > 0
        ? issue.path.map((segment) => String(segment)).join(".")
        : "_form";

    if (!fieldErrors[key]) {
      fieldErrors[key] = [issue.message];
    } else if (!fieldErrors[key].includes(issue.message)) {
      fieldErrors[key].push(issue.message);
    }
  }

  return fieldErrors;
}

/**
 * Safely validates unknown input against any Zod schema and returns a
 * structured result with field-level errors on failure.
 */
export function validateWithSchema<TSchema extends z.ZodType>(
  schema: TSchema,
  input: unknown,
): ValidationResult<z.infer<TSchema>> {
  const parsed = schema.safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }

  return {
    success: false,
    fieldErrors: formatZodFieldErrors(parsed.error),
    issues: parsed.error.issues,
  };
}

