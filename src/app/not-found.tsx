import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen bg-void flex items-center justify-center p-6">
      <div className="w-full max-w-[520px] bg-carbon index-dashed-void p-8 sm:p-10 text-center">
        <div className="index-eyebrow mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
          404 · PAGE NOT FOUND
        </div>
        <h1 className="index-heading text-paper mb-3">Страница не найдена</h1>
        <p className="text-[14px] leading-[1.6] text-ash mb-7">
          Запрошенный адрес не существует в системе{" "}
          <span className="font-mono text-paper">scantap.review</span>.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/" className="index-pill-btn">
            На главную
          </Link>
          <Link href="/admin" className="index-pill-btn-muted">
            Панель управления
          </Link>
        </div>
        <div className="mt-8 flex justify-center">
          <BrandLogo variant="dark" size="sm" />
        </div>
      </div>
    </main>
  );
}
