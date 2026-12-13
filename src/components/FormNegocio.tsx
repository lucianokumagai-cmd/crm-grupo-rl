import { BotaoEnviar } from "@/components/BotaoEnviar";
import { EMPRESAS, ETAPAS, type Empresa, type Etapa } from "@/lib/dominio";
import { salvarNegocio } from "@/app/(app)/actions";

export type NegocioForm = {
  id?: string;
  cliente_id?: string;
  empresa?: Empresa;
  titulo?: string;
  servico?: string | null;
  etapa?: Etapa;
  responsavel_id?: string | null;
  previsao_fechamento?: string | null;
  data_fechamento?: string | null;
  motivo_perda?: string | null;
  observacoes?: string | null;
  valor?: number | null;
};

export function FormNegocio({
  negocio,
  clientes,
  usuarios,
  veValores,
}: {
  negocio: NegocioForm;
  clientes: { id: string; nome: string }[];
  usuarios: { id: string; nome: string }[];
  veValores: boolean;
}) {
  return (
    <form action={salvarNegocio} className="cartao grid gap-4 md:grid-cols-2">
      {negocio.id && <input type="hidden" name="id" value={negocio.id} />}
      <div className="md:col-span-2">
        <label className="rotulo">Título do negócio *</label>
        <input name="titulo" className="campo" required defaultValue={negocio.titulo} placeholder="Ex.: Licença de Operação - Granja Boa Vista" />
      </div>
      <div>
        <label className="rotulo">Cliente *</label>
        <select name="cliente_id" className="campo" required defaultValue={negocio.cliente_id ?? ""}>
          <option value="" disabled>Selecione…</option>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Empresa *</label>
        <select name="empresa" className="campo" defaultValue={negocio.empresa ?? "rl"}>
          {EMPRESAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Serviço</label>
        <input name="servico" className="campo" defaultValue={negocio.servico ?? ""} placeholder="Ex.: LO, outorga, georreferenciamento SIGEF" />
      </div>
      <div>
        <label className="rotulo">Etapa</label>
        <select name="etapa" className="campo" defaultValue={negocio.etapa ?? "contato"}>
          {ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Responsável</label>
        <select name="responsavel_id" className="campo" defaultValue={negocio.responsavel_id ?? ""}>
          <option value="">Sem responsável</option>
          {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Previsão de fechamento</label>
        <input type="date" name="previsao_fechamento" className="campo" defaultValue={negocio.previsao_fechamento ?? ""} />
      </div>
      {veValores && (
        <div>
          <label className="rotulo">Valor da proposta (R$)</label>
          <input name="valor" className="campo" inputMode="decimal" placeholder="0,00"
            defaultValue={negocio.valor != null ? negocio.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) : ""} />
        </div>
      )}
      <div>
        <label className="rotulo">Data de fechamento</label>
        <input type="date" name="data_fechamento" className="campo" defaultValue={negocio.data_fechamento ?? ""} />
        <p className="mt-1 text-xs text-stone-400">Preenchida automaticamente ao fechar, se ficar vazia.</p>
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Motivo da perda (se perdido)</label>
        <input name="motivo_perda" className="campo" defaultValue={negocio.motivo_perda ?? ""} />
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Observações</label>
        <textarea name="observacoes" rows={3} className="campo" defaultValue={negocio.observacoes ?? ""} />
      </div>
      <div className="md:col-span-2 flex justify-end gap-2">
        <BotaoEnviar>Salvar</BotaoEnviar>
      </div>
    </form>
  );
}
