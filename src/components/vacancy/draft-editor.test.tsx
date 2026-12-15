import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Draft } from "@/lib/vacancy-api";
import { DraftEditor } from "./draft-editor";

const base: Draft = {
  id: "d1",
  fields: {
    position: "Staf Operasional",
    company: "PT Contoh Samudra",
    location: "Surabaya",
    requirements: "Lulusan SMA/SMK",
    deadline: "2026-12-20",
    application: "karier@contohsamudra.example",
  },
  evidence: { position: { value: "Staf Operasional", source: "Posisi: Staf Operasional" } },
  warnings: [],
  issues: [],
  duplicates: [
    {
      id: "d2",
      position: "Staf Gudang",
      company: "PT Contoh Samudra",
      location: "Surabaya",
      status: "approved",
      similarity: 80,
    },
  ],
  source_type: "text/plain",
  source_name: "Teks lowongan",
  source_text: "Posisi: Staf Operasional",
  status: "draft",
  revision: 1,
  updated_at: "2026-12-08T00:00:00Z",
  approved_at: null,
};

function renderEditor(draft: Draft = base, suggestions = false) {
  const fetch = vi.fn();
  const confirm = vi.fn(() => false);
  const onSaved = vi.fn();
  const onReload = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("confirm", confirm);
  const user = userEvent.setup();
  render(
    <DraftEditor draft={draft} onSaved={onSaved} onReload={onReload} suggestions={suggestions} />,
  );

  const button = (name: RegExp | string) => screen.getByRole("button", { name });
  async function editPosition(value: string) {
    const input = screen.getByLabelText("Posisi");
    await user.clear(input);
    await user.type(input, value);
  }

  return { user, fetch, confirm, onSaved, onReload, button, editPosition };
}

const respond = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

function leavingIsBlocked() {
  return !fireEvent(window, new Event("beforeunload", { cancelable: true }));
}

describe("draft editor corrections and approval", () => {
  it("saves a correction with the current revision", async () => {
    const { user, fetch, onSaved, button, editPosition } = renderEditor();
    const saved = { ...base, revision: 2 };
    fetch.mockResolvedValue(respond(200, saved));
    expect(button(/Simpan perubahan/)).toBeDisabled();

    await editPosition("Admin Gudang");
    expect(button(/Setujui draf/)).toBeDisabled();
    expect(screen.getByText(/isian dikoreksi/)).toBeInTheDocument();
    await user.click(button(/Simpan perubahan/));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toMatch(/\/drafts\/d1$/);
    expect(init.method).toBe("PUT");
    expect(JSON.parse(init.body)).toEqual({
      fields: { ...base.fields, position: "Admin Gudang" },
      revision: 1,
    });
  });

  it("approves only after confirmation and mentions duplicates", async () => {
    const { user, fetch, onSaved, button } = renderEditor();
    fetch.mockResolvedValue(respond(200, { ...base, status: "approved" }));

    await user.click(button(/Setujui draf/));
    expect(screen.getByText(/Ada kemungkinan duplikasi/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
    await user.click(button("Ya, setujui"));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toMatch(/\/drafts\/d1\/approve$/);
    expect(init.method).toBe("POST");
  });

  it("marks and focuses the field rejected by the server", async () => {
    const { user, fetch, onSaved, button } = renderEditor();
    fetch.mockResolvedValue(
      respond(422, {
        error: {
          message: "Lengkapi draf.",
          issues: [{ field: "deadline", code: "invalid", message: "Pilih tanggal yang valid." }],
        },
      }),
    );

    await user.click(button(/Setujui draf/));
    await user.click(button("Ya, setujui"));

    const deadline = screen.getByLabelText("Tenggat lamaran");
    await waitFor(() => expect(deadline).toHaveFocus());
    expect(deadline).toHaveAttribute("aria-invalid", "true");
    expect(deadline).toHaveAccessibleDescription("Pilih tanggal yang valid.");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("keeps the correction and offers a reload on a revision conflict", async () => {
    const { user, fetch, onReload, button, editPosition } = renderEditor();
    fetch.mockResolvedValue(respond(409, { error: { message: "Draf sudah berubah." } }));

    await editPosition("Admin Gudang");
    await user.click(button(/Simpan perubahan/));
    await user.click(await screen.findByRole("button", { name: "Muat versi terbaru" }));

    expect(onReload).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Posisi")).toHaveValue("Admin Gudang");
  });

  it("is read-only after approval", () => {
    renderEditor({ ...base, status: "approved", approved_at: "2026-12-08T00:00:00Z" });

    expect(screen.getByLabelText("Posisi")).toHaveAttribute("readonly");
    expect(screen.getByRole("status")).toHaveTextContent("Draf disetujui pada");
    expect(screen.queryByRole("button", { name: /Simpan|Setujui/ })).not.toBeInTheDocument();
  });
});

describe("draft editor unsaved changes guard", () => {
  const duplicate = () => screen.getByRole("link", { name: /Staf Gudang/ });

  it("does not interrupt when nothing changed", async () => {
    const { user, confirm } = renderEditor();
    await user.click(duplicate());
    expect(confirm).not.toHaveBeenCalled();
    expect(leavingIsBlocked()).toBe(false);
  });

  it("asks before a link or reload discards a correction", async () => {
    const { confirm, editPosition } = renderEditor();
    await editPosition("Admin Gudang");

    expect(leavingIsBlocked()).toBe(true);
    // fireEvent mengembalikan false jika navigasi dibatalkan.
    expect(fireEvent.click(duplicate())).toBe(false);
    expect(confirm).toHaveBeenCalledOnce();
  });

  it("stops guarding once the correction is reverted", async () => {
    const { editPosition } = renderEditor();
    await editPosition("Admin Gudang");
    await editPosition(base.fields.position);
    expect(leavingIsBlocked()).toBe(false);
  });

  it("blocks a marked button until the admin agrees", async () => {
    const { user, confirm, editPosition } = renderEditor();
    const leave = vi.fn();
    render(
      <button type="button" data-leaves-page onClick={leave}>
        Keluar
      </button>,
    );
    await editPosition("Admin Gudang");

    await user.click(screen.getByRole("button", { name: "Keluar" }));
    expect(leave).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "Keluar" }));
    expect(leave).toHaveBeenCalledOnce();
  });
});

describe("optional AI suggestions", () => {
  const tidy = { requirements: "- Lulusan SMA/SMK\n- Bersedia sif", application: "" };

  it("is hidden while the feature is off", () => {
    renderEditor();
    expect(screen.queryByRole("button", { name: /Rapikan dengan AI/ })).not.toBeInTheDocument();
  });

  it("is hidden once the draft is approved", () => {
    renderEditor({ ...base, status: "approved", approved_at: "2026-12-09T00:00:00Z" }, true);
    expect(screen.queryByRole("button", { name: /Rapikan dengan AI/ })).not.toBeInTheDocument();
  });

  it("shows a suggestion and only changes the field after Terapkan", async () => {
    const { user, fetch, button } = renderEditor(base, true);
    fetch.mockResolvedValue(respond(200, { suggestions: tidy }));
    await user.click(button(/Rapikan dengan AI/));

    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toMatch(/\/drafts\/d1\/suggestions$/);
    expect(init.method).toBe("POST");
    expect(await screen.findByText(/Bersedia sif/)).toBeInTheDocument();
    expect(screen.getByLabelText("Persyaratan")).toHaveValue("Lulusan SMA/SMK");
    expect(button(/Simpan perubahan/)).toBeDisabled();

    await user.click(button(/Terapkan ke persyaratan/));
    expect(screen.getByLabelText("Persyaratan")).toHaveValue(tidy.requirements);
    expect(button(/Simpan perubahan/)).toBeEnabled();
    expect(button(/Setujui draf/)).toBeDisabled();
  });

  it("lets the admin ignore a suggestion", async () => {
    const { user, fetch, button } = renderEditor(base, true);
    fetch.mockResolvedValue(respond(200, { suggestions: tidy }));
    await user.click(button(/Rapikan dengan AI/));
    await user.click(await screen.findByRole("button", { name: "Abaikan" }));
    expect(screen.queryByText(/Bersedia sif/)).not.toBeInTheDocument();
    expect(screen.getByLabelText("Persyaratan")).toHaveValue("Lulusan SMA/SMK");
  });

  it("explains a failure and keeps the draft usable", async () => {
    const { user, fetch, button } = renderEditor(base, true);
    fetch.mockResolvedValue(
      respond(502, {
        error: { code: "suggestions_unavailable", message: "Saran AI belum tersedia." },
      }),
    );
    await user.click(button(/Rapikan dengan AI/));
    expect(await screen.findByText("Saran AI belum tersedia.")).toBeInTheDocument();
    expect(button(/Rapikan dengan AI/)).toBeEnabled();
  });

  it("needs unsaved edits saved first", async () => {
    const { button, editPosition } = renderEditor(base, true);
    await editPosition("Admin Gudang");
    expect(button(/Rapikan dengan AI/)).toBeDisabled();
  });
});
