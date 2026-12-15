import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SourceComposer } from "./source-composer";

const MAX_BYTES = 5 * 1024 * 1024;

function renderComposer() {
  const fetch = vi.fn();
  const onCreated = vi.fn();
  vi.stubGlobal("fetch", fetch);
  // applyAccept: false agar file yang salah tetap sampai ke validasi komponen, seperti drag-and-drop.
  const user = userEvent.setup({ applyAccept: false });
  const view = render(<SourceComposer onCreated={onCreated} />);
  const submit = () => user.click(screen.getByRole("button", { name: /Ekstrak ke draf/ }));

  async function openPoster() {
    await user.click(screen.getByRole("button", { name: "Poster" }));
    return view.container.querySelector<HTMLInputElement>("#source-file")!;
  }

  return { user, fetch, onCreated, submit, openPoster };
}

function fileOf(size: number, name: string, type: string) {
  return new File([new Uint8Array(size)], name, { type });
}

describe("source composer input validation", () => {
  it.each([
    ["kosong", ""],
    ["hanya spasi", "   "],
  ])("rejects text that is %s", async (_, value) => {
    const { user, submit, fetch } = renderComposer();
    if (value) await user.type(screen.getByLabelText("Teks lowongan"), value);
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Teks lowongan masih kosong.");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects text longer than 10,000 characters", async () => {
    const { user, submit, fetch } = renderComposer();
    await user.click(screen.getByLabelText("Teks lowongan"));
    await user.paste("a".repeat(10_001));
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Teks melebihi 10.000 karakter (10.001).");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks for a poster when none is chosen", async () => {
    const { submit, openPoster, fetch } = renderComposer();
    await openPoster();
    await submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Poster belum dipilih.");
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [
      "bukan gambar",
      fileOf(10, "lowongan.pdf", "application/pdf"),
      "Format berkas tidak didukung.",
    ],
    ["kosong", fileOf(0, "kosong.png", "image/png"), "Berkas poster kosong."],
    [
      "di atas 5 MB",
      fileOf(MAX_BYTES + 1, "besar.png", "image/png"),
      "Ukuran poster melebihi 5 MB.",
    ],
  ])("rejects a file that is %s", async (_, file, expected) => {
    const { user, openPoster, fetch } = renderComposer();
    await user.upload(await openPoster(), file);
    expect(screen.getByRole("alert")).toHaveTextContent(expected);
    expect(screen.queryByText(file.name)).not.toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("accepts a PNG of exactly 5 MB", async () => {
    vi.stubGlobal("URL", { createObjectURL: () => "blob:preview", revokeObjectURL: vi.fn() });
    const { user, openPoster } = renderComposer();
    await user.upload(await openPoster(), fileOf(MAX_BYTES, "poster.png", "image/png"));
    expect(screen.getByText("poster.png")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
