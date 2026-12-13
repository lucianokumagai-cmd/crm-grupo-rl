import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { SeloEmpresa } from "@/components/Selo";
import { formatarDocumento, formatarTelefone, soDigitos, type Empresa } from "@/lib/dominio";

export const metadata = { title: "Clientes · CRM Grupo RL" };

export default async function Clientes(props: PageProps<"/clientes">) {
  const sp = await props.searchParams;
  const busca = typeof sp.q === "string" ? sp.q.trim() : "";
  const { supabase } = await exigirAtivo();
  let q = supabase.from("clientes").select("id, nome, documento, cidade, uf, telefone, negocios(empresa)").order("nome").limit(500);
  if (busca) {
    const termo = busca.replace(/[%,()]/g, " ");
    const digitos = soDigitos(busca);
    const filtros = [`nome.ilike.%${termo}%`, `cidade.ilike.%${termo}%`, `contato_nome.ilike.%${termo}%`];
    if (digitos.length >= 3) filtros.push(`documento.ilike.%${digitos}%`, `telefone.ilike.%${digitos}%`);
    q = q.or(filtros.join(","));
  }
  const { data } = await q;

  return (
    <>
      <Cabecalho titulo="Clientes" subtitulo="Cadastro único do Grupo RL, compartilhado entre as duas empresas">
        <Link href="/clientes/novo" className="botao">Novo cliente</Link>
      </Cabecalho>
      <form className="mb-4 flex gap-2">
        <input name="q" defaultValue={busca} className="campo max-w-md" placeholder="Buscar por nome, CPF/CNPJ, telefone, cidade ou contato" />
        <button className="botao-sec">Buscar</button>
      </form>
      <div className="cartao overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-xs text-stone-500">
            <tr>
              <th className="px-4 py-2">Nome</th>
              <th className="px-4 py-2">CPF / CNPJ</th>
              <th className="px-4 py-2">Cidade</th>
              <th className="px-4 py-2">Telefone</th>
              <th className="px-4 py-2">Empresas</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((c) => {
              const empresas = [...new Set((c.negocios as { empresa: Empresa }[]).map((n) => n.empresa))];
              return (
                <tr key={c.id} className="border-t border-stone-100 hover:bg-stone-50">
                  <td className="px-4 py-2 font-medium"><Link href={`/clientes/${c.id}`} className="hover:underline">{c.nome}</Link></td>
                  <td className="px-4 py-2 text-stone-600">{formatarDocumento(c.documento) || "—"}</td>
                  <td className="px-4 py-2 text-stone-600">{c.cidade ? `${c.cidade}${c.uf ? `/${c.uf}` : ""}` : "—"}</td>
                  <td className="px-4 py-2 text-stone-600">{formatarTelefone(c.telefone) || "—"}</td>
                  <td className="px-4 py-2"><div className="flex gap-1">{empresas.map((e) => <SeloEmpresa key={e} empresa={e} />)}</div></td>
                </tr>
              );
            })}
            {(data ?? []).length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-stone-500">{busca ? "Nenhum cliente encontrado." : "Nenhum cliente cadastrado ainda."}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
