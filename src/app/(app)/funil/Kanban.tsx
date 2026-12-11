"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { ETAPAS, formatarData, formatarMoeda, type Etapa } from "@/lib/dominio";
import { moverEtapa } from "../actions";

export type CartaoNegocio = {
  id: string;
  titulo: string;
  etapa: Etapa;
  servico: string | null;
  previsao: string | null;
  cliente: string;
  responsavel: string | null;
  valor?: number | null;
};

export function Kanban({ cartoes, veValores }: { cartoes: CartaoNegocio[]; veValores: boolean }) {
  const [, iniciar] = useTransition();
  const [otimista, mover] = useOptimistic(cartoes, (estado, { id, etapa }: { id: string; etapa: Etapa }) =>
    estado.map((c) => (c.id === id ? { ...c, etapa } : c)),
  );

  const trocar = (id: string, etapa: Etapa) => {
    iniciar(async () => {
      mover({ id, etapa });
      await moverEtapa(id, etapa);
    });
  };

  return (
    <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto pb-4">
      {ETAPAS.map((etapa) => {
        const itens = otimista.filter((c) => c.etapa === etapa.id);
        const total = itens.reduce((s, c) => s + (c.valor ?? 0), 0);
        return (
          <section
            key={etapa.id}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const id = e.dataTransfer.getData("text/plain");
              if (id) trocar(id, etapa.id);
            }}
            className={`flex min-h-[60vh] flex-col rounded-lg border border-t-4 border-stone-200 bg-stone-100/70 ${etapa.cor}`}
          >
            <header className="flex items-baseline justify-between px-3 py-2">
              <h2 className="text-sm font-semibold">{etapa.nome}</h2>
              <span className="text-xs text-stone-500">
                {itens.length}
                {veValores && itens.length > 0 ? ` · ${formatarMoeda(total)}` : ""}
              </span>
            </header>
            <div className="flex flex-1 flex-col gap-2 px-2 pb-2">
              {itens.map((c) => (
                <article
                  key={c.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
                  className="cursor-grab rounded-md border border-stone-200 bg-white p-3 text-sm shadow-xs active:cursor-grabbing"
                >
                  <Link href={`/negocios/${c.id}`} className="font-medium hover:underline">{c.titulo}</Link>
                  <div className="text-xs text-stone-600">{c.cliente}</div>
                  {c.servico && <div className="mt-1 text-xs text-stone-500">{c.servico}</div>}
                  <div className="mt-2 flex items-center justify-between text-xs text-stone-500">
                    <span>{c.responsavel ?? "Sem responsável"}</span>
                    {veValores && c.valor != null && <span className="font-medium text-stone-700">{formatarMoeda(c.valor)}</span>}
                  </div>
                  {c.previsao && etapa.id !== "ganho" && etapa.id !== "perdido" && (
                    <div className="mt-1 text-xs text-stone-400">Previsão: {formatarData(c.previsao)}</div>
                  )}
                  <select
                    aria-label="Mover para etapa"
                    value={c.etapa}
                    onChange={(e) => trocar(c.id, e.target.value as Etapa)}
                    className="mt-2 w-full rounded border border-stone-200 bg-stone-50 px-1 py-0.5 text-xs md:hidden"
                  >
                    {ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
                  </select>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
