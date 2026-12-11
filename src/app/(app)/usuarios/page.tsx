import { exigirDiretoria } from "@/lib/auth";
import { CARGOS, CARGOS_COM_VALORES, type Cargo } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { atualizarUsuario } from "../actions";
import { FormNovoUsuario } from "./FormNovoUsuario";

export const metadata = { title: "Usuários · CRM Grupo RL" };

export default async function Usuarios() {
  const { supabase, perfil } = await exigirDiretoria();
  const { data } = await supabase.from("profiles").select("id, nome, email, cargo, ativo").order("nome");
  return (
    <>
      <Cabecalho titulo="Usuários" subtitulo={`${(data ?? []).filter((u) => u.ativo).length} de 15 acessos em uso. Diretoria, Supervisão e Analista A veem valores.`} />
      <h2 className="mb-2 text-sm font-semibold text-stone-600">Novo usuário</h2>
      <div className="mb-6"><FormNovoUsuario /></div>
      <div className="cartao overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-xs text-stone-500">
            <tr><th className="px-4 py-2">Nome</th><th className="px-4 py-2">E-mail</th><th className="px-4 py-2">Cargo</th><th className="px-4 py-2">Ativo</th><th className="px-4 py-2">Vê valores</th><th /></tr>
          </thead>
          <tbody>
            {(data ?? []).map((u) => (
              <tr key={u.id} className="border-t border-stone-100">
                <td className="px-4 py-2 font-medium">{u.nome}{u.id === perfil.id ? " (você)" : ""}</td>
                <td className="px-4 py-2 text-stone-600">{u.email}</td>
                <td className="px-4 py-2" colSpan={2}>
                  <form action={atualizarUsuario} className="flex items-center gap-3">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="cargo" defaultValue={u.cargo} className="campo w-auto py-1">
                      {CARGOS.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                    <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="ativo" defaultChecked={u.ativo} /> ativo</label>
                    <button className="botao-sec px-2 py-1 text-xs">Salvar</button>
                  </form>
                </td>
                <td className="px-4 py-2">{CARGOS_COM_VALORES.includes(u.cargo as Cargo) ? "Sim" : "Não"}</td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
