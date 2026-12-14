import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdminAuthenticated } from "@/lib/auth";
import { LoginForm } from "./login-form";

async function LoginGate() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin");
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-void flex items-center justify-center p-6">
      <Suspense
        fallback={
          <div className="w-full max-w-[440px] h-[360px] bg-carbon index-dashed-void flex items-center justify-center font-mono text-[12px] text-steel">
            LOADING SESSION...
          </div>
        }
      >
        <LoginGate />
      </Suspense>
    </main>
  );
}
