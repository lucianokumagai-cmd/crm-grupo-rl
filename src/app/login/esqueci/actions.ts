"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type EstadoEsqueci = { erro?: string; ok?: string } | undefined;

export async function enviarLinkRecuperacao(_: EstadoEsqueci, form: FormData): Promise<EstadoEsqueci> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { erro: "Informe o seu e-mail." };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const origem = `${proto}://${host}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origem}/auth/confirm?next=/redefinir-senha`,
  });
  if (error && error.status === 429) {
    return { erro: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." };
  }
  // Mesma resposta exista ou não a conta, para não revelar quais e-mails estão cadastrados.
  return { ok: "Se esse e-mail estiver cadastrado, você vai receber um link para criar uma nova senha. Abra o link neste mesmo navegador." };
}
