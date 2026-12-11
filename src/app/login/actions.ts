"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type EstadoLogin = { erro?: string; aviso?: string } | undefined;

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("senha") ?? ""),
  });
  if (error) {
    if (error.message.toLowerCase().includes("confirm")) return { erro: "Confirme seu e-mail antes de entrar." };
    return { erro: "E-mail ou senha incorretos." };
  }
  redirect("/");
}

// Só funciona enquanto não existir nenhum usuário: cria o primeiro acesso (Diretoria).
export async function configurarPrimeiroUsuario(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const supabase = await createClient();
  const { data: precisa } = await supabase.rpc("precisa_configuracao");
  if (!precisa) return { erro: "O sistema já foi configurado. Peça acesso à Diretoria." };
  const senha = String(form.get("senha") ?? "");
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  const { data, error } = await supabase.auth.signUp({
    email: String(form.get("email") ?? "").trim(),
    password: senha,
    options: { data: { nome: String(form.get("nome") ?? "").trim() } },
  });
  if (error) return { erro: error.message };
  if (!data.session) return { aviso: "Conta criada. Confirme o e-mail que enviamos e depois entre aqui." };
  redirect("/");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
