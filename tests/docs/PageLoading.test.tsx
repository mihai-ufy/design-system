import { describe, expect, it } from "vitest";
import { mount } from "../helpers";
import { PageLoading } from "../../src/docs/PageLoading";
import { ROUTES } from "../../src/docs/nav";

const route = (p: string) => ROUTES.find((r) => r.path === p)!;

describe("PageLoading", () => {
  it("shows the page title, its section and a skeleton body", () => {
    const { container } = mount(() => <PageLoading route={route("/components/spinner")} />);
    expect(container.querySelector(".docs-page__title")?.textContent).toBe("Spinner");
    expect(container.querySelector(".docs-page__crumb")?.textContent).toBe("Components");
    expect(container.querySelectorAll(".ds-skeleton").length).toBeGreaterThan(3);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
  });

  it("announces what is loading", () => {
    const { container } = mount(() => <PageLoading route={route("/components/spinner")} />);
    expect(container.querySelector("[role='status']")?.textContent).toBe("Loading Spinner…");
  });

  it("uses a full-width skeleton for wide pages", () => {
    const { container } = mount(() => <PageLoading route={route("/blocks")} wide />);
    expect(container.querySelector(".docs-loading--wide")).not.toBeNull();
    expect(container.querySelector(".docs-page__title")).toBeNull();
    expect(container.querySelector("[role='status']")?.textContent).toBe("Loading Blocks…");
  });
});
