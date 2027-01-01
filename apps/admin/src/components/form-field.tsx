import { useId, type ComponentProps } from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/** Props for {@link FormField}: those of an input, and its texts. */
export interface FormFieldProps extends ComponentProps<typeof Input> {
  /** Names the field. */
  label: string;
  /** Helps to fill it in. */
  hint?: string;
}

/**
 * An input with its label.
 *
 * @param props - See {@link FormFieldProps}.
 * @returns The field.
 */
export function FormField({ label, hint, ...input }: FormFieldProps) {
  const id = useId();
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-describedby={hint === undefined ? undefined : `${id}-hint`} {...input} />
      {hint !== undefined && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
    </Field>
  );
}
