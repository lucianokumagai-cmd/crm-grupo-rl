import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { situacaoLicenca } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { FormLicenca, type LicencaForm } from "@/components/FormLicenca";
import { excluirLicenca } from "../../actions";

export default async function Licenca(props: PageProps<"/licencas/[id]">) {
  const { id } = await props.params;
  const { supabase, perfil } = await exigirAtivo();
  const [{ data: l }, { data: clientes }, { data: negocios }, { data: usuarios }] = await Promise.all([
    supabase.from("licencas").select("*").eq("id", id).maybeSingle(),
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("negocios").select("id, titulo, cliente_id").order("titulo"),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
  ]);
  if (!l) notFound();
  const s = situacaoLicenca(l.data_vencimento);
  return (
    <>
      <Cabecalho titulo={`${l.tipo}${l.numero ? ` nº ${l.numero}` : ""}`}>
        <span className={`rounded-full px-3 py-1 text-sm ${s.classe}`}>{s.rotulo}</span>
      </Cabecalho>
      <FormLicenca licenca={l as LicencaForm} clientes={clientes ?? []} negocios={(negocios ?? []).filter((n) => n.cliente_id === l.cliente_id)} usuarios={usuarios ?? []} />
      {perfil.cargo === "diretoria" && (
        <form action={excluirLicenca} className="mt-4">
          <input type="hidden" name="id" value={id} />
          <button className="text-sm text-rose-700 hover:underline">Excluir licença</button>
        </form>
      )}
    </>
  );
}
