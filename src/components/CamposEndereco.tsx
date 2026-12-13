"use client";

import { useRef, useState } from "react";
import { formatarCep, soDigitos, UFS } from "@/lib/dominio";

type Endereco = {
  cep?: string | null; logradouro?: string | null; numero?: string | null; complemento?: string | null;
  bairro?: string | null; cidade?: string | null; uf?: string | null;
};

async function buscarCep(cep: string) {
  try {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (r.ok) {
      const j = await r.json();
      if (!j.erro) return { logradouro: j.logradouro, bairro: j.bairro, cidade: j.localidade, uf: j.uf };
      return null;
    }
  } catch {}
  // Reserva: BrasilAPI
  try {
    const r = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);
    if (r.ok) {
      const j = await r.json();
      return { logradouro: j.street, bairro: j.neighborhood, cidade: j.city, uf: j.state };
    }
  } catch {}
  return null;
}

export function CamposEndereco({ inicial }: { inicial: Endereco }) {
  const [e, setE] = useState({
    cep: formatarCep(inicial.cep),
    logradouro: inicial.logradouro ?? "",
    numero: inicial.numero ?? "",
    complemento: inicial.complemento ?? "",
    bairro: inicial.bairro ?? "",
    cidade: inicial.cidade ?? "",
    uf: inicial.uf ?? "",
  });
  const [status, setStatus] = useState<"" | "buscando" | "nao-encontrado">("");
  const numeroRef = useRef<HTMLInputElement>(null);
  const ultimo = useRef(soDigitos(inicial.cep));

  const set = (k: keyof typeof e) => (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setE((x) => ({ ...x, [k]: ev.target.value }));

  async function mudarCep(v: string) {
    const cep = formatarCep(v);
    setE((x) => ({ ...x, cep }));
    const d = soDigitos(cep);
    if (d.length !== 8 || d === ultimo.current) {
      if (d.length < 8) setStatus("");
      return;
    }
    ultimo.current = d;
    setStatus("buscando");
    const r = await buscarCep(d);
    if (!r) return setStatus("nao-encontrado");
    setStatus("");
    setE((x) => ({
      ...x,
      logradouro: r.logradouro || x.logradouro,
      bairro: r.bairro || x.bairro,
      cidade: r.cidade || x.cidade,
      uf: r.uf || x.uf,
    }));
    if (r.logradouro) numeroRef.current?.focus();
  }

  return (
    <>
      <div className="md:col-span-2">
        <label className="rotulo">CEP</label>
        <input name="cep" className="campo" inputMode="numeric" placeholder="00000-000" value={e.cep} onChange={(ev) => mudarCep(ev.target.value)} />
        {status === "buscando" && <p className="mt-1 text-xs text-stone-500">Buscando endereço…</p>}
        {status === "nao-encontrado" && <p className="mt-1 text-xs text-amber-700">CEP não encontrado. Preencha o endereço manualmente.</p>}
      </div>
      <div className="md:col-span-4">
        <label className="rotulo">Rua / logradouro</label>
        <input name="logradouro" className="campo" value={e.logradouro} onChange={set("logradouro")} />
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Número</label>
        <input name="numero" ref={numeroRef} className="campo" value={e.numero} onChange={set("numero")} />
      </div>
      <div className="md:col-span-4">
        <label className="rotulo">Complemento</label>
        <input name="complemento" className="campo" value={e.complemento} onChange={set("complemento")} placeholder="Sala, lote, km, zona rural…" />
      </div>
      <div className="md:col-span-2">
        <label className="rotulo">Bairro</label>
        <input name="bairro" className="campo" value={e.bairro} onChange={set("bairro")} />
      </div>
      <div className="md:col-span-3">
        <label className="rotulo">Cidade</label>
        <input name="cidade" className="campo" value={e.cidade} onChange={set("cidade")} />
      </div>
      <div className="md:col-span-1">
        <label className="rotulo">UF</label>
        <select name="uf" className="campo" value={e.uf} onChange={set("uf")}>
          <option value="">—</option>
          {UFS.map((u) => <option key={u}>{u}</option>)}
        </select>
      </div>
    </>
  );
}
