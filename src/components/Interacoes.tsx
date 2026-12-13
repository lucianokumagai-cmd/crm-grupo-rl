import { BotaoEnviar } from "@/components/BotaoEnviar";
import { createClient } from "@/lib/supabase/server";
import { registrarInteracao } from "@/app/(app)/actions";

export async function Interacoes({ clienteId, negocioId }: { clienteId: string; negocioId?: string }) {
  const supabase = await createClient();
  let q = supabase
    .from("interacoes")
    .select("id, texto, created_at, profiles(nome), negocios(titulo)")
    .eq("cliente_id", clienteId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (negocioId) q = q.eq("negocio_id", negocioId);
  const { data } = await q;

  return (
    <div className="cartao">
      <h2 className="mb-3 font-semibold">Histórico de contatos</h2>
      <form action={registrarInteracao} className="mb-4 space-y-2">
        <input type="hidden" name="cliente_id" value={clienteId} />
        {negocioId && <input type="hidden" name="negocio_id" value={negocioId} />}
        <textarea name="texto" rows={3} required className="campo" placeholder="Registre uma ligação, visita, reunião ou e-mail…" />
        <div className="flex justify-end"><BotaoEnviar pendente="Registrando…">Registrar</BotaoEnviar></div>
      </form>
      {(data ?? []).length === 0 ? (
        <p className="text-sm text-stone-500">Nenhum registro ainda.</p>
      ) : (
        <ol className="space-y-3">
          {data!.map((i) => {
            const autor = i.profiles as unknown as { nome: string } | null;
            const neg = i.negocios as unknown as { titulo: string } | null;
            return (
              <li key={i.id} className="border-l-2 border-marca-100 pl-3">
                <div className="text-xs text-stone-500">
                  {new Date(i.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" })}
                  {" · "}{autor?.nome ?? "—"}
                  {!negocioId && neg ? ` · ${neg.titulo}` : ""}
                </div>
                <p className="text-sm whitespace-pre-wrap">{i.texto}</p>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
