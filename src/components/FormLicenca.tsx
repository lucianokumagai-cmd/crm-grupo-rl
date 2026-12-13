import { BotaoEnviar } from "@/components/BotaoEnviar";
import { EMPRESAS, TIPOS_LICENCA, type Empresa } from "@/lib/dominio";
import { salvarLicenca } from "@/app/(app)/actions";

export type LicencaForm = {
  id?: string; cliente_id?: string; negocio_id?: string | null; empresa?: Empresa; tipo?: string; numero?: string | null;
  orgao?: string | null; processo?: string | null; empreendimento?: string | null; data_emissao?: string | null;
  data_vencimento?: string; responsavel_id?: string | null; observacoes?: string | null;
};

export function FormLicenca({
  licenca, clientes, negocios, usuarios, voltar,
}: {
  licenca: LicencaForm;
  clientes: { id: string; nome: string }[];
  negocios: { id: string; titulo: string; cliente_id: string }[];
  usuarios: { id: string; nome: string }[];
  voltar?: string;
}) {
  const tipos = licenca.tipo && !TIPOS_LICENCA.includes(licenca.tipo) ? [licenca.tipo, ...TIPOS_LICENCA] : TIPOS_LICENCA;
  return (
    <form action={salvarLicenca} className="cartao grid gap-4 md:grid-cols-2">
      {licenca.id && <input type="hidden" name="id" value={licenca.id} />}
      {voltar && <input type="hidden" name="voltar" value={voltar} />}
      <div>
        <label className="rotulo">Cliente *</label>
        <select name="cliente_id" required className="campo" defaultValue={licenca.cliente_id ?? ""}>
          <option value="" disabled>Selecione…</option>
          {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Negócio de origem</label>
        <select name="negocio_id" className="campo" defaultValue={licenca.negocio_id ?? ""}>
          <option value="">Nenhum</option>
          {negocios.map((n) => <option key={n.id} value={n.id}>{n.titulo}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Tipo *</label>
        <select name="tipo" className="campo" defaultValue={licenca.tipo ?? TIPOS_LICENCA[2]}>
          {tipos.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Empresa responsável</label>
        <select name="empresa" className="campo" defaultValue={licenca.empresa ?? "rl"}>
          {EMPRESAS.map((e) => <option key={e.id} value={e.id}>{e.nome}</option>)}
        </select>
      </div>
      <div>
        <label className="rotulo">Número da licença</label>
        <input name="numero" className="campo" defaultValue={licenca.numero ?? ""} />
      </div>
      <div>
        <label className="rotulo">Órgão emissor</label>
        <input name="orgao" className="campo" defaultValue={licenca.orgao ?? ""} placeholder="Ex.: IAT, SEMA, IBAMA, prefeitura" list="orgaos" />
        <datalist id="orgaos">
          {["IBAMA", "IAT", "SEMA", "CETESB", "FEAM", "INEA", "IMA", "FEPAM", "SEMAD", "INCRA", "Prefeitura"].map((o) => <option key={o} value={o} />)}
        </datalist>
      </div>
      <div>
        <label className="rotulo">Nº do processo</label>
        <input name="processo" className="campo" defaultValue={licenca.processo ?? ""} />
      </div>
      <div>
        <label className="rotulo">Empreendimento / imóvel</label>
        <input name="empreendimento" className="campo" defaultValue={licenca.empreendimento ?? ""} />
      </div>
      <div>
        <label className="rotulo">Data de emissão</label>
        <input type="date" name="data_emissao" className="campo" defaultValue={licenca.data_emissao ?? ""} />
      </div>
      <div>
        <label className="rotulo">Data de vencimento *</label>
        <input type="date" name="data_vencimento" required className="campo" defaultValue={licenca.data_vencimento ?? ""} />
      </div>
      <div>
        <label className="rotulo">Responsável pelo acompanhamento</label>
        <select name="responsavel_id" className="campo" defaultValue={licenca.responsavel_id ?? ""}>
          <option value="">Sem responsável</option>
          {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nome}</option>)}
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Observações e condicionantes</label>
        <textarea name="observacoes" rows={4} className="campo" defaultValue={licenca.observacoes ?? ""} />
      </div>
      <div className="md:col-span-2 flex justify-end"><BotaoEnviar>Salvar</BotaoEnviar></div>
    </form>
  );
}
