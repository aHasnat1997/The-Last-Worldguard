import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { HowToFightScreen } from "./how-to-fight-screen";

const open = () => {
  const router = createMemoryRouter(
    [
      { path: "/", element: <p>Main menu</p> },
      { path: "/how-to-fight", element: <HowToFightScreen /> },
    ],
    { initialEntries: ["/how-to-fight"] },
  );
  render(<RouterProvider router={router} />);
  return userEvent.setup();
};

describe("HowToFightScreen", () => {
  it("explains the keys", () => {
    open();
    const keys = screen.getAllByRole("listitem").map(({ textContent }) => textContent);
    expect(keys).toContain("Q Light punch");
    expect(keys).toContain("↑ Jump");
  });

  it("shows the powers of the chosen hero", async () => {
    const user = open();
    expect(screen.getByText("Sunseed")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Kallista" }));
    expect(screen.getByText("Thunder spear")).toBeInTheDocument();
    expect(screen.queryByText("Sunseed")).not.toBeInTheDocument();
  });

  it("goes back with Esc", async () => {
    const user = open();
    await user.keyboard("{Escape}");
    expect(await screen.findByText("Main menu")).toBeInTheDocument();
  });
});
