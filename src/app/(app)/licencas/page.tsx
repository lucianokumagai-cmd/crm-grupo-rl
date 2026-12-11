import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { dataDaquiA, formatarData, situacaoLicenca, type Empresa } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { SeloEmpresa } from "@/components/Selo";

export const metadata = { title: "Licenças · CRM Grupo RL" };

const FILTROS = [
  { id: "todas", nome: "Todas" },
  { id: "vencidas", nome: "Vencidas" },
  { id: "30", nome: "Até 30 dias" },
  { id: "60", nome: "Até 60 dias" },
  { id: "90", nome: "Até 90 dias" },
];

export default async function Licencas(props: PageProps<"/licencas">) {
  const sp = await props.searchParams;
  const filtro = typeof sp.filtro === "string" && FILTROS.some((f) => f.id === sp.filtro) ? sp.filtro : "todas";
  const { supabase } = await exigirAtivo();
  const hoje = dataDaquiA(0);
  const mais = dataDaquiA;

  let q = supabase
    .from("licencas")
    .select("id, tipo, numero, orgao, processo, empreendimento, data_vencimento, empresa, clientes(id, nome), profiles!licencas_responsavel_id_fkey(nome)")
    .order("data_vencimento");
  if (filtro === "vencidas") q = q.lt("data_vencimento", hoje);
  else if (filtro !== "todas") q = q.gte("data_vencimento", hoje).lte("data_vencimento", mais(Number(filtro)));
  const { data } = await q;

  return (
    <>
      <Cabecalho titulo="Licenças" subtitulo="Acompanhamento pós-venda e vencimentos">
        <Link href="/licencas/nova" className="botao">Nova licença</Link>
      </Cabecalho>
      <div className="mb-4 inline-flex flex-wrap rounded-lg border border-stone-200 bg-white p-1">
        {FILTROS.map((f) => (
          <Link key={f.id} href={`/licencas?filtro=${f.id}`}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${filtro === f.id ? "bg-marca-600 text-white" : "text-stone-600 hover:bg-stone-100"}`}>
            {f.nome}
          </Link>
        ))}
      </div>
      <div className="cartao overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-xs text-stone-500">
            <tr>
              <th className="px-4 py-2">Cliente</th>
              <th className="px-4 py-2">Licença</th>
              <th className="px-4 py-2">Órgão / processo</th>
              <th className="px-4 py-2">Responsável</th>
              <th className="px-4 py-2">Vencimento</th>
              <th className="px-4 py-2">Situação</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((l) => {
              const s = situacaoLicenca(l.data_vencimento);
              const c = l.clientes as unknown as { id: string; nome: string };
              const r = l.profiles as unknown as { nome: string } | null;
              return (
                <tr key={l.id} className="border-t border-stone-100 hover:bg-stone-50">
                  <td className="px-4 py-2 font-medium"><Link href={`/clientes/${c.id}`} className="hover:underline">{c.nome}</Link></td>
                  <td className="px-4 py-2">
                    <Link href={`/licencas/${l.id}`} className="hover:underline">{l.tipo}{l.numero ? ` nº ${l.numero}` : ""}</Link>
                    <div className="mt-0.5 flex items-center gap-1 text-xs text-stone-500"><SeloEmpresa empresa={l.empresa as Empresa} />{l.empreendimento}</div>
                  </td>
                  <td className="px-4 py-2 text-stone-600">{l.orgao ?? "—"}{l.processo ? <div className="text-xs">Proc. {l.processo}</div> : null}</td>
                  <td className="px-4 py-2 text-stone-600">{r?.nome ?? "—"}</td>
                  <td className="px-4 py-2">{formatarData(l.data_vencimento)}</td>
                  <td className="px-4 py-2"><span className={`rounded-full px-2 py-0.5 text-xs whitespace-nowrap ${s.classe}`}>{s.rotulo}</span></td>
                </tr>
              );
            })}
            {(data ?? []).length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-stone-500">Nenhuma licença neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
