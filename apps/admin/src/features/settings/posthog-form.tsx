import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useId, useState } from "react";
import { toast } from "sonner";

import { FormError } from "@/components/form-error";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { send } from "@/lib/api";
import { readForm } from "@/lib/read-form";

/** Identifies the settings among the answers of the server. */
export const POSTHOG_KEY = ["settings", "analytics"] as const;

/** How the platform is connected with PostHog. */
export interface PostHogSettings {
  /** Whether the game sends events. */
  enabled: boolean;
  /** Where the project is. */
  region: string;
  /** Sends events. Everybody can see it. */
  projectKey: string;
  /** The number of the project. */
  projectId: string;
  /** Whether the server has a key to read the results. Nobody can see it again. */
  hasSecretKey: boolean;
}

/** Props for {@link PostHogForm}. */
export interface PostHogFormProps {
  /** What is saved. */
  settings: PostHogSettings;
}

/**
 * Connects PostHog. The server tries the keys before it saves them.
 *
 * @param props - See {@link PostHogFormProps}.
 * @returns The form.
 */
export function PostHogForm({ settings }: PostHogFormProps) {
  const client = useQueryClient();
  const regionId = useId();
  const switchId = useId();
  const [enabled, setEnabled] = useState(settings.enabled || !settings.hasSecretKey);
  const { mutate, isPending, error } = useMutation({
    mutationFn: (body: Omit<PostHogSettings, "hasSecretKey"> & { secretKey: string }) =>
      send<PostHogSettings>("PUT", "/settings/analytics", body),
    onSuccess: (saved) => {
      client.setQueryData(POSTHOG_KEY, saved);
      client.removeQueries({ queryKey: ["analytics"] });
      client.removeQueries({ queryKey: ["analytics-live"] });
      toast.success(saved.enabled ? "PostHog is connected." : "PostHog is switched off.");
    },
  });
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const read = readForm(form);
        mutate(
          {
            enabled,
            region: read("region"),
            projectKey: read("projectKey"),
            projectId: read("projectId"),
            secretKey: read("secretKey"),
          },
          {
            onSuccess: () => {
              const field = form.elements.namedItem("secretKey");
              if (field instanceof HTMLInputElement) field.value = "";
            },
          },
        );
      }}
    >
      <Field orientation="horizontal">
        <Switch id={switchId} checked={enabled} onCheckedChange={setEnabled} />
        <FieldLabel htmlFor={switchId}>Count visitors with PostHog</FieldLabel>
      </Field>
      <Field>
        <FieldLabel htmlFor={regionId}>Region</FieldLabel>
        <NativeSelect id={regionId} name="region" defaultValue={settings.region}>
          <NativeSelectOption value="us">US (us.posthog.com)</NativeSelectOption>
          <NativeSelectOption value="eu">EU (eu.posthog.com)</NativeSelectOption>
        </NativeSelect>
      </Field>
      <FormField
        label="Project API key"
        name="projectKey"
        defaultValue={settings.projectKey}
        placeholder="phc_..."
        autoComplete="off"
        spellCheck={false}
        hint="The game sends events with it. In PostHog: Settings, Project, General."
        required
      />
      <FormField
        label="Project ID"
        name="projectId"
        defaultValue={settings.projectId}
        inputMode="numeric"
        placeholder="12345"
        autoComplete="off"
        hint="On the same page of PostHog, and in its address after /project/."
        required
      />
      <FormField
        label="Personal API key"
        name="secretKey"
        type="password"
        placeholder={settings.hasSecretKey ? "Saved. Type a new one to replace it." : "phx_..."}
        autoComplete="off"
        hint='The server reads the results with it. Create it in PostHog with only the permission "Query Read" for this project. It is saved encrypted and never shown again.'
        required={!settings.hasSecretKey}
      />
      <FormError error={error} />
      <Button type="submit" disabled={isPending} className="self-start">
        {isPending ? "Asking PostHog..." : "Save"}
      </Button>
    </form>
  );
}
