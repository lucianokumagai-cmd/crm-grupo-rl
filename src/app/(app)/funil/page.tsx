import Image from "next/image";
import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { EMPRESAS, type Empresa } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { Kanban, type CartaoNegocio } from "./Kanban";

export const metadata = { title: "Funil · CRM Grupo RL" };

export default async function Funil(props: PageProps<"/funil">) {
  const sp = await props.searchParams;
  const empresa: Empresa = sp.empresa === "geomapa" ? "geomapa" : "rl";
  const responsavel = typeof sp.responsavel === "string" ? sp.responsavel : "";
  const { supabase, veValores } = await exigirAtivo();

  let q = supabase
    .from("negocios")
    .select("id, titulo, etapa, servico, previsao_fechamento, responsavel_id, clientes(nome), profiles!negocios_responsavel_id_fkey(nome)")
    .eq("empresa", empresa)
    .order("updated_at", { ascending: false });
  if (responsavel) q = q.eq("responsavel_id", responsavel);

  const [{ data }, { data: usuarios }, valoresRes] = await Promise.all([
    q,
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
    veValores ? supabase.from("negocio_valores").select("negocio_id, valor") : Promise.resolve({ data: [] as { negocio_id: string; valor: number }[] }),
  ]);
  const valores = new Map((valoresRes.data ?? []).map((v) => [v.negocio_id, Number(v.valor)]));

  const cartoes: CartaoNegocio[] = (data ?? []).map((n) => ({
    id: n.id,
    titulo: n.titulo,
    etapa: n.etapa,
    servico: n.servico,
    previsao: n.previsao_fechamento,
    cliente: (n.clientes as unknown as { nome: string } | null)?.nome ?? "",
    responsavel: (n.profiles as unknown as { nome: string } | null)?.nome ?? null,
    valor: veValores ? (valores.get(n.id) ?? null) : undefined,
  }));

  return (
    <>
      <Cabecalho titulo={`Funil de vendas · ${EMPRESAS.find((e) => e.id === empresa)!.nome}`} subtitulo="Arraste os cartões entre as colunas para mudar a etapa">
        <Link href={`/negocios/novo?empresa=${empresa}`} className="botao">Novo negócio</Link>
      </Cabecalho>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-stone-200 bg-white p-1">
          {EMPRESAS.map((e) => (
            <Link
              key={e.id}
              href={`/funil?empresa=${e.id}${responsavel ? `&responsavel=${responsavel}` : ""}`}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium ${empresa === e.id ? `${e.cor} text-white` : "text-stone-600 hover:bg-stone-100"}`}
            >
              <Image src={e.icone} alt="" width={20} height={20} className={`h-5 w-5 rounded-full object-contain ${e.id === "rl" ? "bg-black" : "bg-white"}`} />
              {e.nome}
            </Link>
          ))}
        </div>
        <form className="flex items-center gap-2">
          <input type="hidden" name="empresa" value={empresa} />
          <select name="responsavel" defaultValue={responsavel} className="campo w-auto py-1.5">
            <option value="">Todos os responsáveis</option>
            {(usuarios ?? []).map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
          </select>
          <button className="botao-sec py-1.5">Filtrar</button>
        </form>
      </div>
      <Kanban cartoes={cartoes} veValores={veValores} />
    </>
  );
}
