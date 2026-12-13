"use client";

import { useActionState } from "react";
import { enviarLinkRecuperacao } from "./actions";

export function FormEsqueci() {
  const [estado, acao, pendente] = useActionState(enviarLinkRecuperacao, undefined);
  if (estado?.ok) return <p className="rounded-md bg-marca-50 p-3 text-sm text-marca-900">{estado.ok}</p>;
  return (
    <form action={acao} className="space-y-4">
      <div>
        <label className="rotulo" htmlFor="email">E-mail</label>
        <input className="campo" id="email" name="email" type="email" required autoComplete="email" />
      </div>
      {estado?.erro && <p className="text-sm text-rose-700">{estado.erro}</p>}
      <button className="botao w-full" disabled={pendente}>{pendente ? "Enviando…" : "Enviar link"}</button>
    </form>
  );
}
