import { explain } from "@/lib/api";

/**
 * Says why a form did not work.
 *
 * @param props - What went wrong.
 * @param props.error - The error, or null.
 * @returns The message. It is always there, because screen readers only notice changes of elements they know.
 */
export function FormError({ error }: { /** The error, or null. */ error: Error | null }) {
  return (
    <p role="alert" className="text-sm text-destructive empty:hidden">
      {error && explain(error)}
    </p>
  );
}
