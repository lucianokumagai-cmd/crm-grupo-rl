import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { dataDaquiA, diasAte, EMPRESAS, ETAPAS, formatarData, formatarMoeda, situacaoLicenca, type Empresa, type Etapa } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { SeloEmpresa } from "@/components/Selo";

export const metadata = { title: "Painel · CRM Grupo RL" };

export default async function Painel() {
  const { supabase, veValores, perfil } = await exigirAtivo();
  const em90 = dataDaquiA(90);

  const [{ data: negocios }, { data: licencas }, valoresRes] = await Promise.all([
    supabase.from("negocios").select("id, empresa, etapa, titulo, updated_at, clientes(nome)").order("updated_at", { ascending: false }),
    supabase
      .from("licencas")
      .select("id, tipo, numero, data_vencimento, empresa, clientes(nome)")
      .lte("data_vencimento", em90)
      .order("data_vencimento"),
    veValores ? supabase.from("negocio_valores").select("negocio_id, valor") : Promise.resolve({ data: [] as { negocio_id: string; valor: number }[] }),
  ]);

  const valores = new Map((valoresRes.data ?? []).map((v) => [v.negocio_id, Number(v.valor)]));
  const lista = negocios ?? [];

  const resumo = (empresa: Empresa) => {
    const daEmpresa = lista.filter((n) => n.empresa === empresa);
    return ETAPAS.map((e) => {
      const itens = daEmpresa.filter((n) => n.etapa === e.id);
      return { ...e, qtd: itens.length, valor: itens.reduce((s, n) => s + (valores.get(n.id) ?? 0), 0) };
    });
  };

  const lic = licencas ?? [];
  const vencidas = lic.filter((l) => diasAte(l.data_vencimento) < 0).length;
  const ate30 = lic.filter((l) => { const d = diasAte(l.data_vencimento); return d >= 0 && d <= 30; }).length;
  const ate90 = lic.length - vencidas;

  return (
    <>
      <Cabecalho titulo={`Olá, ${perfil.nome.split(" ")[0]}`} subtitulo="Resumo do funil e das licenças do Grupo RL">
        <Link href="/negocios/novo" className="botao">Novo negócio</Link>
        <Link href="/clientes/novo" className="botao-sec">Novo cliente</Link>
      </Cabecalho>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Link href="/licencas?filtro=vencidas" className="cartao hover:border-rose-300">
          <div className="text-xs font-medium text-stone-500">Licenças vencidas</div>
          <div className="text-3xl font-semibold text-rose-700">{vencidas}</div>
        </Link>
        <Link href="/licencas?filtro=30" className="cartao hover:border-orange-300">
          <div className="text-xs font-medium text-stone-500">Vencem em até 30 dias</div>
          <div className="text-3xl font-semibold text-orange-700">{ate30}</div>
        </Link>
        <Link href="/licencas?filtro=90" className="cartao hover:border-amber-300">
          <div className="text-xs font-medium text-stone-500">Vencem em até 90 dias</div>
          <div className="text-3xl font-semibold text-amber-700">{ate90}</div>
        </Link>
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        {EMPRESAS.map((emp) => (
          <div key={emp.id} className="cartao">
            <div className="mb-3 flex items-center justify-between">
              <SeloEmpresa empresa={emp.id} comLogo />
              <Link href={`/funil?empresa=${emp.id}`} className="text-sm text-marca-700 hover:underline">Ver funil</Link>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {resumo(emp.id).map((e) => (
                  <tr key={e.id} className="border-t border-stone-100">
                    <td className="py-1.5">{e.nome}</td>
                    <td className="py-1.5 text-right font-medium">{e.qtd}</td>
                    {veValores && <td className="w-36 py-1.5 text-right text-stone-600">{formatarMoeda(e.valor)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="cartao">
          <h2 className="mb-3 font-semibold">Próximos vencimentos</h2>
          {lic.length === 0 ? (
            <p className="text-sm text-stone-500">Nenhuma licença vence nos próximos 90 dias.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {lic.slice(0, 8).map((l) => {
                const s = situacaoLicenca(l.data_vencimento);
                const cliente = l.clientes as unknown as { nome: string } | null;
                return (
                  <li key={l.id} className="flex items-center justify-between gap-2 py-2">
                    <Link href={`/licencas/${l.id}`} className="min-w-0 hover:underline">
                      <div className="truncate font-medium">{cliente?.nome}</div>
                      <div className="truncate text-xs text-stone-500">{l.tipo}{l.numero ? ` nº ${l.numero}` : ""} · {formatarData(l.data_vencimento)}</div>
                    </Link>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${s.classe}`}>{s.rotulo}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="cartao">
          <h2 className="mb-3 font-semibold">Negócios movimentados recentemente</h2>
          {lista.length === 0 ? (
            <p className="text-sm text-stone-500">Nenhum negócio cadastrado ainda.</p>
          ) : (
            <ul className="divide-y divide-stone-100 text-sm">
              {lista.slice(0, 8).map((n) => {
                const cliente = n.clientes as unknown as { nome: string } | null;
                return (
                  <li key={n.id} className="flex items-center justify-between gap-2 py-2">
                    <Link href={`/negocios/${n.id}`} className="min-w-0 hover:underline">
                      <div className="truncate font-medium">{n.titulo}</div>
                      <div className="truncate text-xs text-stone-500">{cliente?.nome} · {ETAPAS.find((e) => e.id === (n.etapa as Etapa))?.nome}</div>
                    </Link>
                    <SeloEmpresa empresa={n.empresa as Empresa} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
