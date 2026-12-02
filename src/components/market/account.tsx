"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, FileText, LogIn, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  accountKey,
  marketLogin,
  marketLogout,
  marketRegister,
  useMarketAccount,
  type Account,
} from "@/lib/market-api";
import { Alert, Loading, message } from "@/components/vacancy/shared";

export function AccountGate({
  purpose,
  next,
  hr = false,
  standalone = false,
}: {
  purpose: string;
  next: string;
  hr?: boolean;
  standalone?: boolean;
}) {
  const cv = next === "/analisis-cv";
  const Heading = standalone ? "h1" : "h2";
  const query = new URLSearchParams({ next, ...(hr ? { role: "hr" } : {}) });
  const signup = new URLSearchParams(query);
  signup.set("mode", "daftar");
  return (
    <section className="market-content access-prompt">
      {standalone ? null : (
        <span className="market-icon">
          <LogIn size={23} aria-hidden="true" />
        </span>
      )}
      <Heading>Masuk untuk {purpose}</Heading>
      <p>
        {hr
          ? "Buat akun HR untuk memasang lowongan dan mengelola pin lokasi."
          : cv
            ? "Masuk dengan akun Dewaloker untuk mengunggah CV dan melihat saran."
            : "Gunakan akun Dewaloker untuk melanjutkan."}
      </p>
      <div className="market-actions">
        <Link className="market-button market-dark" href={"/akun?" + query}>
          Masuk {standalone ? null : <ArrowRight size={16} aria-hidden="true" />}
        </Link>
        <Link className="market-button market-light" href={"/akun?" + signup}>
          Buat akun
        </Link>
      </div>
    </section>
  );
}

export function AccountPage() {
  const query = useMarketAccount();
  const cache = useQueryClient();
  const params = useSearchParams();
  const router = useRouter();
  const signup = params.get("mode") === "daftar";
  const hr = params.get("role") === "hr";
  const next = params.get("next");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const toggle = new URLSearchParams(params.toString());
  if (signup) toggle.delete("mode");
  else toggle.set("mode", "daftar");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setBusy(true);
    try {
      const active = signup
        ? await marketRegister({
            email,
            password,
            name: String(form.get("name")).trim(),
            role: form.get("role") === "hr" ? "hr" : "seeker",
          })
        : await marketLogin(email, password);
      cache.setQueryData(accountKey, active);
      const commonRoute =
        next === "/analisis-cv" ||
        next === "/komunitas" ||
        next === "/chat" ||
        (next !== null && /^\/lowongan\/[0-9a-f-]{36}$/.test(next));
      const roleRoute = next === (active.role === "hr" ? "/hr" : "/pelamar");
      router.push(
        next && (commonRoute || roleRoute) ? next : active.role === "hr" ? "/hr" : "/pelamar",
      );
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  async function exit() {
    setBusy(true);
    setError("");
    try {
      await marketLogout();
      cache.removeQueries({ queryKey: ["market-hr"] });
      cache.removeQueries({ queryKey: ["market-private"] });
      cache.setQueryData(accountKey, null);
    } catch (failure) {
      setError(message(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="market-shell market-section">
      {query.isPending ? (
        <Loading>Memeriksa akun…</Loading>
      ) : query.isError ? (
        <Alert>
          {message(query.error)}{" "}
          <Button
            variant="plain"
            className="market-text-link"
            type="button"
            onClick={() => void query.refetch()}
          >
            Coba lagi
          </Button>
        </Alert>
      ) : query.data ? (
        <AccountDetails account={query.data} onExit={() => void exit()} busy={busy} error={error} />
      ) : (
        <form
          className="market-form account-form"
          key={signup ? "signup" : "signin"}
          onSubmit={submit}
        >
          <span className="market-icon">
            <UserRound size={24} aria-hidden="true" />
          </span>
          <h1>{signup ? "Buat akun" : "Masuk ke Dewaloker"}</h1>
          <p>
            {signup
              ? "Pilih akun pencari kerja atau HR untuk mulai."
              : "Gunakan email akun Dewaloker."}
          </p>
          {signup ? (
            <label>
              Nama lengkap
              <Input
                className="market-control"
                name="name"
                autoComplete="name"
                maxLength={100}
                required
                disabled={busy}
              />
            </label>
          ) : null}
          <label>
            Email
            <Input
              className="market-control"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              disabled={busy}
            />
          </label>
          <label>
            Kata sandi
            <Input
              className="market-control"
              name="password"
              type="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 10 : undefined}
              maxLength={72}
              required
              disabled={busy}
            />
          </label>
          {signup ? (
            <fieldset className="role-picker">
              <legend id="account-role-label">Jenis akun</legend>
              <RadioGroup
                name="role"
                aria-labelledby="account-role-label"
                defaultValue={hr ? "hr" : "seeker"}
                disabled={busy}
              >
                <div className="role-option">
                  <RadioGroupItem id="account-role-seeker" value="seeker" />
                  <Label htmlFor="account-role-seeker">Pencari kerja</Label>
                </div>
                <div className="role-option">
                  <RadioGroupItem id="account-role-hr" value="hr" />
                  <Label htmlFor="account-role-hr">HR / Perekrut</Label>
                </div>
              </RadioGroup>
              <p>Gunakan minimal 10 karakter untuk kata sandi.</p>
            </fieldset>
          ) : null}
          {error ? <Alert>{error}</Alert> : null}
          <Button
            variant="plain"
            className="market-button market-dark"
            type="submit"
            disabled={busy}
          >
            {busy ? "Memproses…" : signup ? "Buat akun" : "Masuk"}{" "}
            <ArrowRight size={17} aria-hidden="true" />
          </Button>
          <p>
            {signup ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <Link className="market-text-link" href={"/akun" + (toggle.size ? "?" + toggle : "")}>
              {signup ? "Masuk" : "Daftar"}
            </Link>
          </p>
        </form>
      )}
    </section>
  );
}

function AccountDetails({
  account,
  onExit,
  busy,
  error,
}: {
  account: Account;
  onExit: () => void;
  busy: boolean;
  error: string;
}) {
  return (
    <section className="market-form account-form">
      <span className="market-icon">
        <UserRound size={24} aria-hidden="true" />
      </span>
      <h1>Akun saya</h1>
      <p>
        {account.name} · {account.role === "hr" ? "HR / Perekrut" : "Pencari kerja"}
      </p>
      <p>{account.email}</p>
      <div className="market-actions">
        {account.role === "hr" ? (
          <Link className="market-button market-light" href="/hr">
            <BriefcaseBusiness size={17} aria-hidden="true" /> Ruang HR
          </Link>
        ) : (
          <Link className="market-button market-light" href="/pelamar">
            <BriefcaseBusiness size={17} aria-hidden="true" /> Dasbor pelamar
          </Link>
        )}
        <Link className="market-button market-light" href="/analisis-cv">
          <FileText size={17} aria-hidden="true" /> Analisis CV
        </Link>
      </div>
      {error ? <Alert>{error}</Alert> : null}
      <Button
        variant="plain"
        className="market-button market-plain"
        type="button"
        onClick={onExit}
        disabled={busy}
      >
        <LogOut size={16} aria-hidden="true" /> {busy ? "Memproses…" : "Keluar"}
      </Button>
    </section>
  );
}
