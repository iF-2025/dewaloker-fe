import { describe, expect, it, vi } from "vitest";
import { apiUrlSchema, getServiceStatus } from "./api";

const payload = {
  services: [
    { name: "backend", status: "ok" },
    { name: "database", status: "unavailable" },
    { name: "ai", status: "ok" },
  ],
};
describe("API client", () => {
  it("normalizes the URL and validates the response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
    vi.stubGlobal("fetch", fetchMock);
    expect(await getServiceStatus("http://localhost:8080/")).toEqual(payload);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8080/api/v1/status");
  });
  it.each([
    "invalid",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "https://user:secret@example.com",
    "http://localhost:8080?token=x",
  ])("rejects unsafe URL %s", (url) => {
    expect(apiUrlSchema.safeParse(url).success).toBe(false);
  });
  it("reports non-success responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(getServiceStatus("http://localhost:8080")).rejects.toThrow("Backend");
  });
  it("rejects duplicate services", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          services: [payload.services[0], payload.services[0], payload.services[0]],
        }),
      }),
    );
    await expect(getServiceStatus("http://localhost:8080")).rejects.toThrow();
  });
  it("rejects malformed data", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ services: [] }) }),
    );
    await expect(getServiceStatus("http://localhost:8080")).rejects.toThrow();
  });
});
