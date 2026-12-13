"use client";

import { useActionState } from "react";
import { CampoMascara } from "./CampoMascara";
import { BotaoEnviar } from "./BotaoEnviar";
import { CamposEndereco } from "./CamposEndereco";
import { salvarCliente } from "@/app/(app)/actions";

export type ClienteForm = {
  id?: string; nome?: string; tipo?: string; documento?: string | null; contato_nome?: string | null;
  email?: string | null; telefone?: string | null; cidade?: string | null; uf?: string | null; observacoes?: string | null;
  cep?: string | null; logradouro?: string | null; numero?: string | null; complemento?: string | null; bairro?: string | null;
};

export function FormCliente({ cliente }: { cliente: ClienteForm }) {
  const [estado, acao] = useActionState(salvarCliente, undefined);
  return (
    <form action={acao} className="cartao grid gap-4 md:grid-cols-6">
      {cliente.id && <input type="hidden" name="id" value={cliente.id} />}
      <div className="md:col-span-4">
        <label className="rotulo">Nome / Razão social *</label>
        <input name="nome" required className="campo" defaultValue={cliente.nome} />
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Tipo</label>
        <select name="tipo" className="campo" defaultValue={cliente.tipo ?? "PJ"}>
          <option value="PJ">Pessoa jurídica</option>
          <option value="PF">Pessoa física</option>
        </select>
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">CPF / CNPJ</label>
        <CampoMascara name="documento" mascara="documento" defaultValue={cliente.documento} placeholder="000.000.000-00 ou 00.000.000/0000-00" />
      </div>
      <div className="md:col-span-4">
        <label className="rotulo">Pessoa de contato</label>
        <input name="contato_nome" className="campo" defaultValue={cliente.contato_nome ?? ""} />
      </div>
      <div className="md:col-span-3">
        <label className="rotulo">E-mail</label>
        <input name="email" type="email" className="campo" defaultValue={cliente.email ?? ""} />
      </div>
      <div className="md:col-span-3">
        <label className="rotulo">Telefone / WhatsApp</label>
        <CampoMascara name="telefone" mascara="telefone" defaultValue={cliente.telefone} placeholder="(00) 00000-0000" />
      </div>
      <CamposEndereco inicial={cliente} />
      <div className="md:col-span-6">
        <label className="rotulo">Observações</label>
        <textarea name="observacoes" rows={3} className="campo" defaultValue={cliente.observacoes ?? ""} />
      </div>
      <div className="md:col-span-6 flex items-center justify-end gap-3">
        {estado?.erro && <p className="text-sm text-rose-700">{estado.erro}</p>}
        <BotaoEnviar>Salvar</BotaoEnviar>
      </div>
    </form>
  );
}
