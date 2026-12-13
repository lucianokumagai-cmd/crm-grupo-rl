import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { formatarData, formatarTelefone, formatarMoeda, nomeEtapa, situacaoLicenca, type Empresa, type Etapa } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { SeloEmpresa } from "@/components/Selo";
import { Interacoes } from "@/components/Interacoes";
import { excluirNegocio } from "../../actions";

export default async function Negocio(props: PageProps<"/negocios/[id]">) {
  const { id } = await props.params;
  const { supabase, veValores, perfil } = await exigirAtivo();
  const [{ data: n }, { data: valor }, { data: licencas }] = await Promise.all([
    supabase
      .from("negocios")
      .select("*, clientes(id, nome, telefone, email), profiles!negocios_responsavel_id_fkey(nome)")
      .eq("id", id)
      .maybeSingle(),
    veValores ? supabase.from("negocio_valores").select("valor").eq("negocio_id", id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("licencas").select("id, tipo, numero, data_vencimento").eq("negocio_id", id).order("data_vencimento"),
  ]);
  if (!n) notFound();
  const cliente = n.clientes as { id: string; nome: string; telefone: string | null; email: string | null };
  const resp = n.profiles as { nome: string } | null;

  const linha = (rotulo: string, valor: React.ReactNode) => (
    <div className="flex justify-between gap-4 border-t border-stone-100 py-2 text-sm">
      <dt className="text-stone-500">{rotulo}</dt>
      <dd className="text-right font-medium">{valor}</dd>
    </div>
  );

  return (
    <>
      <Cabecalho titulo={n.titulo} subtitulo={cliente.nome}>
        <Link href={`/negocios/${id}/editar`} className="botao-sec">Editar</Link>
        {n.etapa === "ganho" && (
          <Link href={`/licencas/nova?cliente=${cliente.id}&negocio=${id}&empresa=${n.empresa}`} className="botao">Cadastrar licença</Link>
        )}
      </Cabecalho>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-1">
          <div className="cartao">
            <div className="mb-2"><SeloEmpresa empresa={n.empresa as Empresa} comLogo /></div>
            <dl>
              {linha("Etapa", nomeEtapa(n.etapa as Etapa))}
              {linha("Cliente", <Link className="text-marca-700 hover:underline" href={`/clientes/${cliente.id}`}>{cliente.nome}</Link>)}
              {cliente.telefone && linha("Telefone", formatarTelefone(cliente.telefone))}
              {linha("Serviço", n.servico ?? "—")}
              {linha("Responsável", resp?.nome ?? "—")}
              {veValores && linha("Valor", formatarMoeda(valor ? Number(valor.valor) : null))}
              {linha("Previsão de fechamento", formatarData(n.previsao_fechamento))}
              {(n.etapa === "ganho" || n.etapa === "perdido") && linha("Fechado em", formatarData(n.data_fechamento))}
              {n.etapa === "perdido" && linha("Motivo da perda", n.motivo_perda ?? "—")}
            </dl>
            {n.observacoes && <p className="mt-3 text-sm whitespace-pre-wrap text-stone-600">{n.observacoes}</p>}
          </div>
          <div className="cartao">
            <h2 className="mb-2 font-semibold">Licenças deste negócio</h2>
            {(licencas ?? []).length === 0 ? (
              <p className="text-sm text-stone-500">{n.etapa === "ganho" ? "Nenhuma licença cadastrada." : "Disponível depois do fechamento (ganho)."}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {licencas!.map((l) => {
                  const s = situacaoLicenca(l.data_vencimento);
                  return (
                    <li key={l.id} className="flex items-center justify-between gap-2">
                      <Link href={`/licencas/${l.id}`} className="hover:underline">{l.tipo}{l.numero ? ` nº ${l.numero}` : ""}</Link>
                      <span className={`rounded-full px-2 py-0.5 text-xs ${s.classe}`}>{formatarData(l.data_vencimento)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {perfil.cargo === "diretoria" && (
            <form action={excluirNegocio}>
              <input type="hidden" name="id" value={id} />
              <button className="text-sm text-rose-700 hover:underline">Excluir negócio</button>
            </form>
          )}
        </div>
        <div className="lg:col-span-2">
          <Interacoes clienteId={cliente.id} negocioId={id} />
        </div>
      </div>
    </>
  );
}
