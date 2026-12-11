import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormNegocio } from "@/components/FormNegocio";
import type { Empresa } from "@/lib/dominio";

export const metadata = { title: "Novo negócio · CRM Grupo RL" };

export default async function NovoNegocio(props: PageProps<"/negocios/novo">) {
  const sp = await props.searchParams;
  const { supabase, perfil, veValores } = await exigirAtivo();
  const [{ data: clientes }, { data: usuarios }] = await Promise.all([
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
  ]);
  return (
    <>
      <Cabecalho titulo="Novo negócio">
        <Link href="/clientes/novo" className="botao-sec">Cadastrar cliente novo</Link>
      </Cabecalho>
      {(clientes ?? []).length === 0 && (
        <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">Cadastre um cliente antes de criar o primeiro negócio.</p>
      )}
      <FormNegocio
        negocio={{
          empresa: sp.empresa === "geomapa" ? "geomapa" : ("rl" as Empresa),
          cliente_id: typeof sp.cliente === "string" ? sp.cliente : undefined,
          responsavel_id: perfil.id,
        }}
        clientes={clientes ?? []}
        usuarios={usuarios ?? []}
        veValores={veValores}
      />
    </>
  );
}
