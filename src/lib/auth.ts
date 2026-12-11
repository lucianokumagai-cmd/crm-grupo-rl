import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CARGOS_COM_VALORES, type Cargo } from "@/lib/dominio";

export type Perfil = { id: string; nome: string; email: string; cargo: Cargo; ativo: boolean };

export const getPerfil = cache(async () => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) redirect("/login");
  const { data } = await supabase.from("profiles").select("id, nome, email, cargo, ativo").eq("id", uid).single();
  if (!data) redirect("/login");
  const perfil = data as Perfil;
  return { supabase, perfil, veValores: perfil.ativo && CARGOS_COM_VALORES.includes(perfil.cargo) };
});

export async function exigirAtivo() {
  const ctx = await getPerfil();
  if (!ctx.perfil.ativo) redirect("/aguardando");
  return ctx;
}

export async function exigirDiretoria() {
  const ctx = await exigirAtivo();
  if (ctx.perfil.cargo !== "diretoria") redirect("/");
  return ctx;
}
