import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Button } from "@/components/ui/button";

afterEach(cleanup);

test("un composant de l'application se rend et réagit au clic", () => {
  const onClick = vi.fn();
  render(<Button onClick={onClick}>Ajouter</Button>);
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
  expect(onClick).toHaveBeenCalledOnce();
});
