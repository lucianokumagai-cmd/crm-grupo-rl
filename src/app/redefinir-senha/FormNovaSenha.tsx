"use client";

import { useActionState } from "react";
import { definirNovaSenha } from "./actions";

export function FormNovaSenha() {
  const [estado, acao, pendente] = useActionState(definirNovaSenha, undefined);
  return (
    <form action={acao} className="space-y-4">
      <div>
        <label className="rotulo" htmlFor="senha">Nova senha (mínimo 8 caracteres)</label>
        <input className="campo" id="senha" name="senha" type="password" minLength={8} required autoComplete="new-password" />
      </div>
      <div>
        <label className="rotulo" htmlFor="confirmacao">Confirmar nova senha</label>
        <input className="campo" id="confirmacao" name="confirmacao" type="password" minLength={8} required autoComplete="new-password" />
      </div>
      {estado?.erro && <p className="text-sm text-rose-700">{estado.erro}</p>}
      <button className="botao w-full" disabled={pendente}>{pendente ? "Salvando…" : "Salvar e entrar"}</button>
    </form>
  );
}
