import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Badge } from "../src/components/ui/Badge";

describe("Badge", () => {
  it("renders active variant with children text", () => {
    render(<Badge variant="active">Active</Badge>);
    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("renders expired variant", () => {
    render(<Badge variant="expired">Expired</Badge>);
    expect(screen.getByText("Expired")).toBeInTheDocument();
  });
});
