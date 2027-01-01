import { Tooltip } from "@base-ui/react/tooltip";
import { RouterProvider } from "react-router";

import { router } from "@/app/router";

/**
 * Connects the app to the services every screen uses.
 *
 * @returns The whole app.
 */
export function Providers() {
  return (
    <Tooltip.Provider>
      <RouterProvider router={router} />
    </Tooltip.Provider>
  );
}
