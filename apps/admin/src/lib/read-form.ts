/**
 * Reads the texts of a form.
 *
 * @param form - The form.
 * @returns A function that reads a field by its name.
 */
export function readForm(form: HTMLFormElement): (field: string) => string {
  const values = new FormData(form);
  return (field) => {
    const value = values.get(field);
    return typeof value === "string" ? value : "";
  };
}
