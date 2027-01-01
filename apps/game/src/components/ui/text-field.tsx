import { useId, useState, type InputHTMLAttributes } from "react";

import { Action } from "@/components/ui/action";
import { cn } from "@/lib/utils";

type NativeProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "autoComplete" | "defaultValue" | "maxLength" | "minLength" | "name" | "onChange" | "required" | "value"
>;

/** Props for {@link TextField}. */
export interface TextFieldProps extends NativeProps {
  /** What to type, shown above the field. */
  label: string;
  /** What is expected. A password can be shown while typing. */
  type?: "text" | "email" | "password";
  /** A rule or explanation under the field. */
  hint?: string;
  /** Marks the current text as not possible. The hint should say why. */
  isInvalid?: boolean;
  /** Extra classes for layout. */
  className?: string;
}

/**
 * A field to type text into, with its label and hint.
 *
 * @param props - See {@link TextFieldProps}.
 * @returns The field.
 * @example
 * <TextField label="Email" name="email" type="email" autoComplete="email" required />
 */
export function TextField({
  label,
  type = "text",
  hint,
  isInvalid = false,
  className,
  ...props
}: TextFieldProps) {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={cn("w-full max-w-110", className)}>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-body font-extrabold">
          {label}
        </label>
        {isPassword && (
          <Action
            aria-label={`Show ${label.toLowerCase()}`}
            aria-pressed={isVisible}
            onClick={() => setIsVisible(!isVisible)}
            className="touch-target px-2 text-note font-medium text-muted uppercase transition-colors hover:text-brass-light"
          >
            {isVisible ? "Hide" : "Show"}
          </Action>
        )}
      </div>
      <input
        {...props}
        id={id}
        type={isPassword && isVisible ? "text" : type}
        spellCheck={false}
        autoCapitalize="none"
        aria-invalid={isInvalid}
        aria-describedby={hint === undefined ? undefined : `${id}-hint`}
        className="touch-target mt-1.5 w-full border-4 border-steel bg-ink px-4 py-2 text-title font-medium text-white transition-colors hover:border-ash focus:border-brass short:mt-0.5 short:py-0.5"
      />
      {hint !== undefined && (
        <p id={`${id}-hint`} className="mt-1.5 text-caption text-muted short:mt-0.5">
          {hint}
        </p>
      )}
    </div>
  );
}
