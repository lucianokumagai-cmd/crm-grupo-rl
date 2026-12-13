"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function definirNovaSenha(_: { erro?: string } | undefined, form: FormData) {
  const senha = String(form.get("senha") ?? "");
  if (senha.length < 8) return { erro: "A nova senha precisa ter pelo menos 8 caracteres." };
  if (senha !== String(form.get("confirmacao") ?? "")) return { erro: "As senhas não conferem." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    if (error.message.toLowerCase().includes("different")) return { erro: "A nova senha precisa ser diferente da anterior." };
    return { erro: "Não foi possível salvar. Peça um novo link e tente de novo." };
  }
  redirect("/");
}
