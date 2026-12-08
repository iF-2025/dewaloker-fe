import { useEffect } from "react";

const question = "Perubahan belum disimpan. Tinggalkan halaman dan buang perubahan?";

// Menahan muat ulang, tutup tab, tautan, dan tombol [data-leaves-page] selama ada koreksi.
export function useUnsavedGuard(active: boolean) {
  useEffect(() => {
    if (!active) return;

    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }

    function click(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const control = (event.target as Element).closest("a[href], [data-leaves-page]");
      if (!control) return;
      // Tautan di tab baru dan lompatan dalam halaman tidak membuang isian.
      if (control.getAttribute("target") === "_blank") return;
      if (control.getAttribute("href")?.startsWith("#")) return;
      if (window.confirm(question)) return;
      event.preventDefault();
      event.stopPropagation();
    }

    window.addEventListener("beforeunload", beforeUnload);
    // Fase capture agar berjalan sebelum handler Link dan tombol.
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [active]);
}
