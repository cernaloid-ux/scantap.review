import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { PlaqueEditor } from "@/components/editor/plaque-editor";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPublicBaseUrl } from "@/lib/validation";

async function StandaloneEditorGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/login");
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-dashed border-graphite">
        <span className="index-eyebrow mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
          STANDALONE VECTOR WORKBENCH
        </span>
        <h1 className="index-heading text-paper">
          Конструктор табличек для типографии
        </h1>
        <p className="text-[14px] text-steel mt-1">
          Свободный режим: задайте любой URL, размер в миллиметрах, логотип и
          выгрузите чистый PDF 1.4 / SVG 1.1 в кривых для CorelDRAW X4/X5.
        </p>
      </div>

      <PlaqueEditor defaultUrl={`${getPublicBaseUrl()}/demo`} />
    </div>
  );
}

export default function AdminEditorPage() {
  return (
    <AdminShell activeNav="editor">
      <Suspense
        fallback={
          <div className="bg-carbon index-dashed-void p-12 text-center font-mono text-[12px] text-steel">
            LOADING PREPRESS STUDIO...
          </div>
        }
      >
        <StandaloneEditorGate />
      </Suspense>
    </AdminShell>
  );
}
