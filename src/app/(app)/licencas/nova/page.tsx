import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormLicenca } from "@/components/FormLicenca";
import type { Empresa } from "@/lib/dominio";

export const metadata = { title: "Nova licença · CRM Grupo RL" };

export default async function NovaLicenca(props: PageProps<"/licencas/nova">) {
  const sp = await props.searchParams;
  const { supabase, perfil } = await exigirAtivo();
  const cliente = typeof sp.cliente === "string" ? sp.cliente : undefined;
  const negocio = typeof sp.negocio === "string" ? sp.negocio : undefined;
  const [{ data: clientes }, { data: negocios }, { data: usuarios }] = await Promise.all([
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("negocios").select("id, titulo, cliente_id").eq("etapa", "ganho").order("titulo"),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
  ]);
  return (
    <>
      <Cabecalho titulo="Nova licença" />
      <FormLicenca
        licenca={{ cliente_id: cliente, negocio_id: negocio, empresa: sp.empresa === "geomapa" ? "geomapa" : ("rl" as Empresa), responsavel_id: perfil.id }}
        clientes={clientes ?? []}
        negocios={negocios ?? []}
        usuarios={usuarios ?? []}
        voltar={negocio ? `/negocios/${negocio}` : cliente ? `/clientes/${cliente}` : "/licencas"}
      />
    </>
  );
}
