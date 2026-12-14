import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieOptions,
  verifyAdminPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      password?: unknown;
    } | null;
    const password = typeof body?.password === "string" ? body.password : "";

    if (!password) {
      return NextResponse.json(
        { error: "Введите пароль администратора." },
        { status: 400 }
      );
    }

    const result = await verifyAdminPassword(password);
    if (!result.ok) {
      if (result.reason === "unconfigured") {
        return NextResponse.json(
          {
            error:
              "Авторизация не настроена на сервере (проверьте ADMIN_PASSWORD и SESSION_SECRET).",
          },
          { status: 500 }
        );
      }
      return NextResponse.json({ error: "Неверный пароль." }, { status: 401 });
    }

    const token = await createSessionToken();
    const response = NextResponse.json({ ok: true });
    response.cookies.set({
      ...getSessionCookieOptions(),
      value: token,
    });
    return response;
  } catch (err) {
    console.error("[auth] Login error:", err);
    return NextResponse.json(
      { error: "Внутренняя ошибка при входе." },
      { status: 500 }
    );
  }
}
