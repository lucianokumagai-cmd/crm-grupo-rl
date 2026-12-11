"use client";

import { useActionState } from "react";
import { alterarSenha } from "../actions";

export function FormSenha() {
  const [estado, acao, pendente] = useActionState(alterarSenha, undefined);
  return (
    <form action={acao} className="cartao max-w-md space-y-3">
      <h2 className="font-semibold">Alterar senha</h2>
      <div><label className="rotulo">Nova senha</label><input name="senha" type="password" minLength={8} required className="campo" /></div>
      <div><label className="rotulo">Confirmar nova senha</label><input name="confirmacao" type="password" minLength={8} required className="campo" /></div>
      {estado && <p className={`text-sm ${estado.erro ? "text-rose-700" : "text-marca-700"}`}>{estado.erro ?? estado.ok}</p>}
      <button className="botao" disabled={pendente}>Salvar senha</button>
    </form>
  );
}
