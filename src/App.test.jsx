import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.jsx";

// The estimator lazy-loads and decompresses its dictionaries on first use.
const RESULT_TIMEOUT = { timeout: 15_000 };

function setup() {
  const user = userEvent.setup();
  render(<App />);
  return { user, input: screen.getByLabelText("Try a password") };
}

describe("App", () => {
  let fetchSpy;
  let xhrSpy;
  let beaconSpy;

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, "fetch");
    xhrSpy = vi.spyOn(XMLHttpRequest.prototype, "open");
    navigator.sendBeacon ??= () => true;
    beaconSpy = vi.spyOn(navigator, "sendBeacon");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("starts empty and waiting for input", () => {
    setup();
    expect(screen.getByText("Waiting for input...")).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.queryByRole("button", { name: "Clear password" })).not.toBeInTheDocument();
  });

  it("rates a common password as weak and explains why", async () => {
    const { user, input } = setup();
    await user.type(input, "password");

    expect(await screen.findByText("Room to strengthen", {}, RESULT_TIMEOUT)).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText(/^Worth noting:/)).toBeInTheDocument();
  });

  it("rates a long passphrase as hard to guess", async () => {
    const { user, input } = setup();
    await user.type(input, "correct horse battery staple");

    expect(await screen.findByText("Hard to guess", {}, RESULT_TIMEOUT)).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(screen.getByText(/^\d+\.\d bits$/)).toBeInTheDocument();
  });

  it("never sends the password anywhere", async () => {
    const { user, input } = setup();
    await user.type(input, "hunter2");
    await screen.findByText("Room to strengthen", {}, RESULT_TIMEOUT);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrSpy).not.toHaveBeenCalled();
    expect(beaconSpy).not.toHaveBeenCalled();
  });

  it("toggles password visibility", async () => {
    const { user, input } = setup();
    expect(input).toHaveAttribute("type", "password");

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(input).toHaveAttribute("type", "password");
  });

  it("clears the password, re-hides it, and refocuses the input", async () => {
    const { user, input } = setup();
    await user.click(screen.getByRole("button", { name: "Show password" }));
    await user.type(input, "hunter2");

    await user.click(screen.getByRole("button", { name: "Clear password" }));

    expect(input).toHaveValue("");
    expect(input).toHaveAttribute("type", "password");
    expect(input).toHaveFocus();
    expect(screen.getByText("Waiting for input...")).toBeInTheDocument();
  });

  it("switches the color theme", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const stage = container.querySelector("main");
    expect(stage).toHaveAttribute("data-theme", "auto");

    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(stage).toHaveAttribute("data-theme", "dark");
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "false");
  });
});
