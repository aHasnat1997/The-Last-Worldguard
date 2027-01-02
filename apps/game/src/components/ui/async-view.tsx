import type { ReactNode } from "react";

import { SlantedButton } from "@/components/ui/slanted-button";
import { StatusMessage } from "@/components/ui/status-message";
import type { AsyncState } from "@/hooks/use-async-data";

/** Props for {@link AsyncView}. */
export interface AsyncViewProps<T> {
  /** The result of `useAsyncData`. */
  state: AsyncState<T>;
  /** Decides whether the loaded data has nothing to show. */
  isEmpty?: (data: T) => boolean;
  /** Shown when `isEmpty` returns true. */
  emptyMessage?: string;
  /** Shown while loading, in place of a short word. */
  loading?: ReactNode;
  /** Renders the loaded data. `replace` swaps it after the player changes something. */
  children: (data: T, replace: (data: T) => void) => ReactNode;
}

/**
 * Shows the loading, error, empty or loaded state of a request.
 *
 * @param props - See {@link AsyncViewProps}.
 * @returns The view for the current state.
 * @example
 * <AsyncView state={planet}>{(data) => <PlanetNeeds needs={data.needs} />}</AsyncView>
 */
export function AsyncView<T>({
  state,
  isEmpty,
  emptyMessage = "Nothing here yet",
  loading = <StatusMessage title="Loading..." />,
  children,
}: AsyncViewProps<T>) {
  if (state.status === "loading") return loading;
  if (state.status === "error") {
    return (
      <StatusMessage
        role="alert"
        title="Something went wrong"
        description="The galaxy did not answer. Check your connection and try again."
      >
        <SlantedButton onClick={state.retry}>Try again</SlantedButton>
      </StatusMessage>
    );
  }
  if (isEmpty?.(state.data)) return <StatusMessage title={emptyMessage} />;
  return children(state.data, state.replace);
}
