import { TextField, type TextFieldProps } from "@/components/ui/text-field";

import { LIMITS, NAME_HINT, PASSWORD_HINT } from "../data/rules";

/**
 * The field for the name other players see.
 *
 * @param props - The name so far.
 * @param props.defaultValue - The current name, when there is one.
 * @returns The field, named "name".
 */
export function NameField({ defaultValue }: Pick<TextFieldProps, "defaultValue">) {
  return (
    <TextField
      label="Player name"
      name="name"
      autoComplete="nickname"
      defaultValue={defaultValue}
      minLength={LIMITS.minName}
      maxLength={LIMITS.maxName}
      hint={NAME_HINT}
      required
    />
  );
}

/**
 * The field for a password the player makes up.
 *
 * @param props - What it is called.
 * @param props.label - What to type.
 * @param props.name - The name of the value in the form.
 * @returns The field.
 */
export function NewPasswordField({ label, name }: Pick<TextFieldProps, "label" | "name">) {
  return (
    <TextField
      label={label}
      name={name}
      type="password"
      autoComplete="new-password"
      minLength={LIMITS.minPassword}
      maxLength={LIMITS.maxPassword}
      hint={PASSWORD_HINT}
      required
    />
  );
}
