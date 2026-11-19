import { z } from "zod";

export const apiUrlSchema = z
  .string()
  .trim()
  .url("Masukkan URL backend yang valid.")
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        ["http:", "https:"].includes(url.protocol) &&
        !url.username &&
        !url.password &&
        !url.search &&
        !url.hash
      );
    } catch {
      return false;
    }
  }, "Gunakan URL HTTP atau HTTPS tanpa kredensial, query, atau fragment.")
  .transform((value) => value.replace(/\/+$/, ""));

const statusSchema = z.object({
  services: z
    .array(
      z.object({
        name: z.enum(["backend", "database", "ai"]),
        status: z.enum(["ok", "unavailable"]),
      }),
    )
    .length(3)
    .refine((items) => new Set(items.map((item) => item.name)).size === 3),
});

export type ServiceStatus = z.infer<typeof statusSchema>["services"][number];

export async function getServiceStatus(baseUrl: string, signal?: AbortSignal) {
  const url = apiUrlSchema.parse(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  try {
    const response = await fetch(`${url}/api/v1/status`, {
      signal: controller.signal,
      credentials: "omit",
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Backend belum dapat dihubungi.");
    return statusSchema.parse(await response.json());
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}
