import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { usePlayerStore } from "@/stores/player-store";

import { HeroScreen } from "./hero-screen";

const open = (address: string) => {
  const router = createMemoryRouter(
    [
      { path: "/", element: <p>Main menu</p> },
      { path: "/avatar", element: <p>Avatar</p> },
      { path: "/heroes/:heroId", element: <HeroScreen /> },
    ],
    { initialEntries: [address] },
  );
  render(<RouterProvider router={router} />);
  return { router, user: userEvent.setup() };
};

describe("HeroScreen", () => {
  it("shows the hero from the address", async () => {
    open("/heroes/himani");
    expect(await screen.findByRole("heading", { level: 1, name: "Himani" })).toBeInTheDocument();
    expect(screen.getByText("Long reach, control")).toBeInTheDocument();
    expect(screen.getByText("Ears that hear snow")).toBeInTheDocument();
  });

  it("goes round the heroes with the arrow keys, then back where the player came from", async () => {
    const { router, user } = open("/avatar");
    await router.navigate("/heroes/ronjoy");
    await screen.findByRole("heading", { name: "Ronjoy" });

    await user.keyboard("{ArrowRight}");
    await screen.findByRole("heading", { name: "Himani" });
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    await screen.findByRole("heading", { name: "Jyoti" });

    await user.keyboard("{Escape}");
    expect(await screen.findByText("Avatar")).toBeInTheDocument();
  });

  it("keeps the focus on the arrow link while heroes change", async () => {
    const { user } = open("/heroes/ronjoy");
    await user.click(await screen.findByRole("link", { name: /Himani/ }));
    await screen.findByRole("heading", { name: "Himani" });
    expect(screen.getByRole("link", { name: /Bijoya/ })).toHaveFocus();
  });

  it("goes to the main menu when the link was opened directly", async () => {
    const { user } = open("/heroes/ronjoy");
    await user.keyboard("{ArrowRight}{Escape}");
    expect(await screen.findByText("Main menu")).toBeInTheDocument();
  });

  it("lets the player fight with another hero", async () => {
    const { user } = open("/heroes/timir");
    await user.click(await screen.findByRole("button", { name: /Choose Timir/ }));
    expect(screen.getByText(/Your avatar/)).toBeInTheDocument();
    expect(usePlayerStore.getState().heroId).toBe("timir");
  });

  it("explains an unknown hero", () => {
    open("/heroes/nobody");
    expect(screen.getByRole("heading", { name: "Unknown hero" })).toBeInTheDocument();
  });
});
