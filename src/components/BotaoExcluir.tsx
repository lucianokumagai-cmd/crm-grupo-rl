"use client";

import { useState } from "react";
import { BotaoEnviar } from "./BotaoEnviar";

// Exclusão em duas etapas: o primeiro clique pede confirmação.
export function BotaoExcluir({
  acao, id, rotulo, aviso,
}: { acao: (f: FormData) => Promise<void>; id: string; rotulo: string; aviso: string }) {
  const [confirmando, setConfirmando] = useState(false);
  if (!confirmando) {
    return (
      <button type="button" onClick={() => setConfirmando(true)} className="botao-sec border-rose-200 text-rose-700 hover:bg-rose-50">
        {rotulo}
      </button>
    );
  }
  return (
    <form action={acao} className="flex flex-wrap items-center gap-2 rounded-md border border-rose-200 bg-rose-50 p-2">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm text-rose-800">{aviso}</span>
      <BotaoEnviar className="botao bg-rose-600 hover:bg-rose-700" pendente="Excluindo…">Sim, excluir</BotaoEnviar>
      <button type="button" onClick={() => setConfirmando(false)} className="botao-sec">Cancelar</button>
    </form>
  );
}
