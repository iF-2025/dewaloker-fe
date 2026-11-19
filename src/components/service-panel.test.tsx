import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ServicePanel } from "./service-panel";

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ServicePanel />
    </QueryClientProvider>,
  );
}
describe("service panel", () => {
  it("shows real dependency status from the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          services: [
            { name: "backend", status: "ok" },
            { name: "database", status: "unavailable" },
            { name: "ai", status: "ok" },
          ],
        }),
      }),
    );
    renderPanel();
    expect(await screen.findByText("Belum tersedia")).toBeInTheDocument();
    expect(screen.getAllByText("Terhubung")).toHaveLength(2);
  });
  it("shows recovery guidance when the backend is offline", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    renderPanel();
    expect(await screen.findByText(/Jalankan API dan periksa URL/)).toBeInTheDocument();
  });
  it("validates edited URLs before changing the backend", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const user = userEvent.setup();
    renderPanel();
    await screen.findByText(/Jalankan API dan periksa URL/);
    await user.clear(screen.getByLabelText("Alamat backend"));
    await user.type(screen.getByLabelText("Alamat backend"), "invalid");
    await user.click(screen.getByRole("button", { name: "Periksa koneksi" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("URL backend");
  });
});
