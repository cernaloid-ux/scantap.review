"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n/provider";

export function Drawer({
  label,
  close,
  children,
}: {
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useI18n();
  useEffect(() => {
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={label}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent text-white open:flex justify-end backdrop:bg-black/80"
    >
      <button
        type="button"
        tabIndex={-1}
        className="flex-1 cursor-pointer"
        aria-label={t.cart.close}
        onClick={close}
      />
      {children}
    </dialog>
  );
}
