"use client";

import { useActionState } from "react";
import { CARGOS } from "@/lib/dominio";
import { criarUsuario } from "../actions";

export function FormNovoUsuario() {
  const [estado, acao, pendente] = useActionState(criarUsuario, undefined);
  return (
    <form action={acao} className="cartao grid gap-3 md:grid-cols-5 md:items-end">
      <div>
        <label className="rotulo">Nome</label>
        <input name="nome" required className="campo" />
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">E-mail</label>
        <input name="email" type="email" required className="campo" />
      </div>
      <div>
        <label className="rotulo">Cargo</label>
        <select name="cargo" className="campo" defaultValue="analista_b">
          {CARGOS.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Senha provisória</label>
        <input name="senha" required minLength={8} className="campo" />
      </div>
      <div className="flex items-center justify-between gap-3 md:col-span-5">
        <p className={`text-sm ${estado?.erro ? "text-rose-700" : "text-marca-700"}`}>{estado?.erro ?? estado?.ok ?? ""}</p>
        <button className="botao" disabled={pendente}>{pendente ? "Criando…" : "Criar usuário"}</button>
      </div>
    </form>
  );
}
