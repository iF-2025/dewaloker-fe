export const fieldNames = [
  "position",
  "company",
  "location",
  "requirements",
  "deadline",
  "application",
] as const;

export type FieldName = (typeof fieldNames)[number];
export type Fields = Record<FieldName, string>;
export type DraftStatus = "draft" | "approved";
export type Issue = { field: FieldName; code: string; message: string };
export type Session = { username: string; suggestions?: boolean };
export type Suggestion = { requirements: string; application: string };
export type DraftSummary = {
  id: string;
  position: string;
  company: string;
  location: string;
  source_type: string;
  status: DraftStatus;
  updated_at: string;
  approved_at: string | null;
};
export type Draft = {
  id: string;
  fields: Fields;
  evidence: Partial<Record<FieldName, { value: string; source: string }>>;
  warnings: string[];
  issues: Issue[];
  duplicates: (Pick<DraftSummary, "id" | "position" | "company" | "location" | "status"> & {
    similarity: number;
  })[];
  source_type: string;
  source_name: string;
  source_text: string;
  status: DraftStatus;
  revision: number;
  updated_at: string;
  approved_at: string | null;
};

const apiRoot =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/$/, "") + "/api/v1";

export class RequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly issues: Issue[] = [],
  ) {
    super(message);
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiRoot + path, { ...init, credentials: "include", cache: "no-store" });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new RequestError("Koneksi terputus. Periksa jaringan lalu coba lagi.", 0);
  }
  if (response.ok) {
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  }
  const result = (await response.json().catch(() => null)) as {
    error?: { message?: string; issues?: Issue[] };
  } | null;
  throw new RequestError(
    result?.error?.message ?? "Permintaan belum berhasil. Coba lagi.",
    response.status,
    result?.error?.issues,
  );
}

function json(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export const session = (signal?: AbortSignal) => request<Session>("/session", { signal });
export const signIn = (username: string, password: string) =>
  request<Session>("/session", json("POST", { username, password }));
export const signOut = () => request<void>("/session", { method: "DELETE" });
export const listDrafts = (status: string, q: string, page: number, signal?: AbortSignal) =>
  request<{ items: DraftSummary[]; has_more: boolean }>(
    "/drafts?" + new URLSearchParams({ status, q, page: String(page) }),
    { signal },
  );
export const loadDraft = (id: string, signal?: AbortSignal) =>
  request<Draft>("/drafts/" + encodeURIComponent(id), { signal });
export const createDraft = (input: string | File, key: string) => {
  const query = typeof input === "string" ? "" : "?" + new URLSearchParams({ name: input.name });
  return request<Draft>("/drafts" + query, {
    method: "POST",
    body: input,
    headers: {
      "Content-Type": typeof input === "string" ? "text/plain; charset=utf-8" : input.type,
      "X-Idempotency-Key": key,
    },
  });
};
export const saveDraft = (draft: Draft, fields: Fields, approve = false) =>
  request<Draft>(
    "/drafts/" + encodeURIComponent(draft.id) + (approve ? "/approve" : ""),
    json(approve ? "POST" : "PUT", { fields, revision: draft.revision }),
  );
export const requestSuggestions = (id: string) =>
  request<{ suggestions: Suggestion }>("/drafts/" + encodeURIComponent(id) + "/suggestions", {
    method: "POST",
  }).then((result) => result.suggestions);
export const posterURL = (id: string) => apiRoot + "/drafts/" + encodeURIComponent(id) + "/poster";

export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(
    new Date(date),
  );
