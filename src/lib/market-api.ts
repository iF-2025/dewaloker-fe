import { useQuery } from "@tanstack/react-query";
import { RequestError, request } from "./vacancy-api";

export const kinds = {
  "full-time": "Penuh waktu",
  "part-time": "Paruh waktu",
  contract: "Kontrak",
  internship: "Magang",
  freelance: "Lepas",
} as const;

export type JobKind = keyof typeof kinds;
export type Account = { id: string; name: string; email: string; role: "seeker" | "hr" };
export type JobFields = {
  title: string;
  company: string;
  location: string;
  kind: JobKind;
  requirements: string;
  application: string;
  deadline: string;
  latitude: number | null;
  longitude: number | null;
};
export type Job = JobFields & {
  id: string;
  revision: number;
  status: "draft" | "published";
  published_at: string | null;
};
export type CVReview = {
  sections: { name: string; found: boolean }[];
  skills: string[];
  directions: { name: string; skills: string[] }[];
  suggestions: { title: string; detail: string }[];
  recommendations?: Recommendation[];
  recommendations_available?: boolean;
};
export type Recommendation = { job: Job; matched_skills: string[] };
export type Application = {
  id: string;
  job_id: string;
  job_title: string;
  company: string;
  candidate_id: string;
  candidate_name: string;
  matched_skills: string[];
  shared: boolean;
  read_at: string | null;
  created_at: string;
};
type ApplicationRecord = Omit<Application, "job_title" | "company" | "candidate_name">;
export type Person = Pick<Account, "id" | "name" | "role"> & { following: boolean };
export type Thread = {
  id: string;
  other_id: string;
  other_name: string;
  updated_at: string;
  preview: string;
};
export type Message = { id: number; sender_id: string; body: string; created_at: string };
type Page<T> = { items: T[]; has_more: boolean };
type Listing = { items: Job[]; has_more: boolean };

export const accountKey = ["market-account"] as const;

export function useMarketAccount() {
  return useQuery({
    queryKey: accountKey,
    queryFn: async ({ signal }) => {
      try {
        return await request<Account>("/account/session", { signal });
      } catch (error) {
        if (error instanceof RequestError && error.status === 401) return null;
        throw error;
      }
    },
    retry: false,
    staleTime: 30_000,
  });
}

function json(method: string, body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export const marketLogin = (email: string, password: string) =>
  request<Account>("/account/session", json("POST", { email, password }));
export const marketRegister = (input: Omit<Account, "id"> & { password: string }) =>
  request<Account>("/accounts", json("POST", input));
export const marketLogout = () => request<void>("/account/session", { method: "DELETE" });
export const readJobs = (query: URLSearchParams = new URLSearchParams(), signal?: AbortSignal) =>
  request<Listing>("/jobs?" + query, { signal });
export const readJob = (id: string, signal?: AbortSignal) =>
  request<Job>("/jobs/" + encodeURIComponent(id), { signal });
export const readOwnJobs = (page: number, signal?: AbortSignal) =>
  request<Listing>("/hr/jobs?page=" + page, { signal });
export const writeJob = (
  data: JobFields & Pick<Job, "id" | "revision" | "status">,
  editing: boolean,
) =>
  request<Job>(
    editing ? "/hr/jobs/" + encodeURIComponent(data.id) : "/hr/jobs",
    json(editing ? "PUT" : "POST", data),
  );

const fileTypes: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

export function fileKind(file: File) {
  return fileTypes[file.name.split(".").at(-1)?.toLowerCase() ?? ""];
}

function upload<T>(route: string, file: File) {
  return request<T>(route, {
    method: "POST",
    headers: { "Content-Type": fileKind(file) || file.type },
    body: file,
  });
}

export const readPoster = (file: File) =>
  upload<{ fields: Record<string, string> }>("/hr/poster", file);
export const runCV = (file: File) => upload<CVReview>("/account/cv-review", file);

export const candidateDashboard = (page: number, signal?: AbortSignal) =>
  request<Page<Application> & { skills: string[]; recommendations: Recommendation[] }>(
    "/account/candidate-dashboard?page=" + page,
    { signal },
  );
export const saveSkills = (skills: string[]) =>
  request<{ skills: string[] }>("/account/skills", json("PUT", { skills }));
export const applyForJob = (id: string, share_skills: boolean) =>
  request<ApplicationRecord>(
    "/jobs/" + encodeURIComponent(id) + "/applications",
    json("POST", { share_skills }),
  );
export const myApplication = (id: string, signal?: AbortSignal) =>
  request<ApplicationRecord | null>("/jobs/" + encodeURIComponent(id) + "/applications/me", {
    signal,
  });
export const hrApplications = (page: number, matched: boolean, signal?: AbortSignal) =>
  request<Page<Application> & { unread_matches: number }>(
    "/hr/applications?" + new URLSearchParams({ page: String(page), matched: matched ? "1" : "0" }),
    { signal },
  );
export const readApplication = (id: string) =>
  request<void>("/hr/applications/" + encodeURIComponent(id) + "/read", { method: "PUT" });
export const findPeople = (q: string, following: boolean, page: number, signal?: AbortSignal) =>
  request<Page<Person>>(
    "/people?" + new URLSearchParams({ q, page: String(page), following: following ? "1" : "0" }),
    { signal },
  );
export const changeFollow = (id: string, following: boolean) =>
  request<void>("/people/" + encodeURIComponent(id) + "/follow", {
    method: following ? "PUT" : "DELETE",
  });
export const openThread = (id: string) =>
  request<{ id: string }>("/people/" + encodeURIComponent(id) + "/thread", { method: "POST" });
export const readThreads = (page: number, signal?: AbortSignal) =>
  request<Page<Thread>>("/chat/threads?page=" + page, { signal });
export const readMessages = (thread: string, before?: number, signal?: AbortSignal) =>
  request<Page<Message> & { other: Person }>(
    "/chat/threads/" +
      encodeURIComponent(thread) +
      "/messages" +
      (before ? "?before=" + before : ""),
    { signal },
  );
export const sendMessage = (thread: string, id: string, body: string) =>
  request<Message>(
    "/chat/threads/" + encodeURIComponent(thread) + "/messages",
    json("POST", { id, body }),
  );

export function applyHref(value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  return "mailto:" + encodeURIComponent(value).replace("%40", "@");
}
