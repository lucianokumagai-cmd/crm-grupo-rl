import Link from "next/link";
import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { enderecoCompleto, formatarData, formatarDocumento, formatarTelefone, formatarMoeda, nomeEtapa, situacaoLicenca, type Empresa, type Etapa } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { SeloEmpresa } from "@/components/Selo";
import { Interacoes } from "@/components/Interacoes";
import { BotaoExcluir } from "@/components/BotaoExcluir";
import { excluirCliente } from "../../actions";

export default async function Cliente(props: PageProps<"/clientes/[id]">) {
  const { id } = await props.params;
  const { supabase, veValores, perfil } = await exigirAtivo();
  const [{ data: c }, { data: negocios }, { data: licencas }] = await Promise.all([
    supabase.from("clientes").select("*").eq("id", id).maybeSingle(),
    supabase.from("negocios").select("id, titulo, empresa, etapa, updated_at").eq("cliente_id", id).order("updated_at", { ascending: false }),
    supabase.from("licencas").select("id, tipo, numero, orgao, data_vencimento, empresa").eq("cliente_id", id).order("data_vencimento"),
  ]);
  if (!c) notFound();

  let valores = new Map<string, number>();
  if (veValores && negocios?.length) {
    const { data } = await supabase.from("negocio_valores").select("negocio_id, valor").in("negocio_id", negocios.map((n) => n.id));
    valores = new Map((data ?? []).map((v) => [v.negocio_id, Number(v.valor)]));
  }

  const info = [
    ["CPF / CNPJ", formatarDocumento(c.documento) || null],
    ["Contato", c.contato_nome],
    ["E-mail", c.email],
    ["Telefone", formatarTelefone(c.telefone) || null],
    ["Endereço", enderecoCompleto(c)],
  ];

  return (
    <>
      <Cabecalho titulo={c.nome} subtitulo={c.tipo === "PF" ? "Pessoa física" : "Pessoa jurídica"}>
        <Link href={`/clientes/${id}/editar`} className="botao-sec">Editar</Link>
        <Link href={`/negocios/novo?cliente=${id}`} className="botao-sec">Novo negócio</Link>
        <Link href={`/licencas/nova?cliente=${id}`} className="botao">Nova licença</Link>
        {perfil.cargo === "diretoria" && (
          <BotaoExcluir
            acao={excluirCliente}
            id={id}
            rotulo="Excluir cliente"
            aviso={`Excluir ${c.nome}? ${(negocios?.length ?? 0) + (licencas?.length ?? 0) > 0 ? `Isso apaga também ${negocios?.length ?? 0} negócio(s) e ${licencas?.length ?? 0} licença(s).` : ""} Não dá para desfazer.`}
          />
        )}
      </Cabecalho>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4">
          <div className="cartao">
            <dl>
              {info.map(([r, v]) => (
                <div key={r} className="flex justify-between gap-4 border-t border-stone-100 py-2 text-sm first:border-t-0">
                  <dt className="text-stone-500">{r}</dt><dd className="text-right font-medium">{v ?? "—"}</dd>
                </div>
              ))}
            </dl>
            {c.observacoes && <p className="mt-3 text-sm whitespace-pre-wrap text-stone-600">{c.observacoes}</p>}
          </div>
          <div className="cartao">
            <h2 className="mb-2 font-semibold">Negócios</h2>
            {(negocios ?? []).length === 0 ? <p className="text-sm text-stone-500">Nenhum negócio.</p> : (
              <ul className="space-y-2 text-sm">
                {negocios!.map((n) => (
                  <li key={n.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <Link href={`/negocios/${n.id}`} className="block truncate font-medium hover:underline">{n.titulo}</Link>
                      <div className="text-xs text-stone-500">
                        {nomeEtapa(n.etapa as Etapa)}{veValores && valores.has(n.id) ? ` · ${formatarMoeda(valores.get(n.id))}` : ""}
                      </div>
                    </div>
                    <SeloEmpresa empresa={n.empresa as Empresa} />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="cartao">
            <h2 className="mb-2 font-semibold">Licenças</h2>
            {(licencas ?? []).length === 0 ? <p className="text-sm text-stone-500">Nenhuma licença.</p> : (
              <ul className="space-y-2 text-sm">
                {licencas!.map((l) => {
                  const s = situacaoLicenca(l.data_vencimento);
                  return (
                    <li key={l.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <Link href={`/licencas/${l.id}`} className="block truncate font-medium hover:underline">{l.tipo}{l.numero ? ` nº ${l.numero}` : ""}</Link>
                        <div className="text-xs text-stone-500">{l.orgao ?? ""} · vence {formatarData(l.data_vencimento)}</div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${s.classe}`}>{s.rotulo}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
        <div className="lg:col-span-2"><Interacoes clienteId={id} /></div>
      </div>
    </>
  );
}
