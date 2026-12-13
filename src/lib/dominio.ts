export type Empresa = "rl" | "geomapa";
export type Cargo = "diretoria" | "supervisao" | "analista_a" | "analista_b" | "assistente";
export type Etapa = "contato" | "visita" | "proposta" | "ganho" | "perdido";

export const EMPRESAS: { id: Empresa; nome: string; logo: string; icone: string; cor: string }[] = [
  { id: "rl", nome: "RL Ambiental", logo: "/logos/grupo-rl.png", icone: "/logos/grupo-rl.png", cor: "bg-marca-600" },
  { id: "geomapa", nome: "Geomapa", logo: "/logos/geomapa.jpeg", icone: "/logos/geomapa-icone.jpeg", cor: "bg-red-700" },
];

export const nomeEmpresa = (e: Empresa) => EMPRESAS.find((x) => x.id === e)?.nome ?? e;

export const ETAPAS: { id: Etapa; nome: string; cor: string }[] = [
  { id: "contato", nome: "Contato", cor: "border-t-stone-400" },
  { id: "visita", nome: "Visita", cor: "border-t-amber-500" },
  { id: "proposta", nome: "Proposta", cor: "border-t-sky-500" },
  { id: "ganho", nome: "Fechado (ganho)", cor: "border-t-emerald-600" },
  { id: "perdido", nome: "Fechado (perdido)", cor: "border-t-rose-500" },
];

export const nomeEtapa = (e: Etapa) => ETAPAS.find((x) => x.id === e)?.nome ?? e;

export const CARGOS: { id: Cargo; nome: string }[] = [
  { id: "diretoria", nome: "Diretoria" },
  { id: "supervisao", nome: "Supervisão" },
  { id: "analista_a", nome: "Analista A" },
  { id: "analista_b", nome: "Analista B" },
  { id: "assistente", nome: "Assistente" },
];

export const nomeCargo = (c: Cargo) => CARGOS.find((x) => x.id === c)?.nome ?? c;

export const CARGOS_COM_VALORES: Cargo[] = ["diretoria", "supervisao", "analista_a"];

export const TIPOS_LICENCA = [
  "LP - Licença Prévia",
  "LI - Licença de Instalação",
  "LO - Licença de Operação",
  "LAS - Licença Ambiental Simplificada",
  "LAU - Licença Ambiental Única",
  "Outorga de uso de água",
  "Dispensa de licença",
  "Autorização de supressão vegetal",
  "CAR",
  "Certificação SIGEF/INCRA",
  "Outro",
];

export const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

export function formatarMoeda(v: number | null | undefined) {
  if (v == null) return "—";
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarData(d: string | null | undefined) {
  if (!d) return "—";
  const [a, m, dia] = d.slice(0, 10).split("-");
  return `${dia}/${m}/${a}`;
}

export function diasAte(d: string) {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const alvo = new Date(d.slice(0, 10) + "T00:00:00");
  return Math.round((alvo.getTime() - hoje.getTime()) / 86400000);
}

export function situacaoLicenca(venc: string) {
  const dias = diasAte(venc);
  if (dias < 0) return { rotulo: `Vencida há ${-dias} dia${dias === -1 ? "" : "s"}`, classe: "bg-rose-100 text-rose-800" };
  if (dias <= 30) return { rotulo: `Vence em ${dias} dia${dias === 1 ? "" : "s"}`, classe: "bg-orange-100 text-orange-800" };
  if (dias <= 90) return { rotulo: `Vence em ${dias} dias`, classe: "bg-amber-100 text-amber-800" };
  return { rotulo: "Em dia", classe: "bg-emerald-100 text-emerald-800" };
}

/** Data (AAAA-MM-DD) daqui a N dias, no fuso de Brasília. */
export function dataDaquiA(dias: number) {
  const d = new Date(Date.now() + dias * 86400000);
  return d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

export const soDigitos = (v: string | null | undefined) => (v ?? "").replace(/\D/g, "");

/** 000.000.000-00 (CPF) ou 00.000.000/0000-00 (CNPJ). Aceita valor parcial (para máscara). */
export function formatarDocumento(v: string | null | undefined) {
  const d = soDigitos(v).slice(0, 14);
  if (!d) return "";
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2");
  }
  return d
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2");
}

/** (00) 0000-0000 ou (00) 00000-0000. Aceita valor parcial e +55 na frente. */
export function formatarTelefone(v: string | null | undefined) {
  let d = soDigitos(v);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  const corte = resto.length === 9 ? 5 : 4;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

export function cpfValido(v: string | null | undefined) {
  const d = soDigitos(v);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const dv = (n: number) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dv(9) === Number(d[9]) && dv(10) === Number(d[10]);
}

export function cnpjValido(v: string | null | undefined) {
  const d = soDigitos(v);
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  const dv = (n: number) => {
    const pesos = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const soma = pesos.reduce((s, p, i) => s + p * Number(d[i]), 0);
    const r = soma % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return dv(12) === Number(d[12]) && dv(13) === Number(d[13]);
}

/** Mensagem de erro do CPF/CNPJ, ou null se vazio ou válido. */
export function erroDocumento(v: string | null | undefined) {
  const d = soDigitos(v);
  if (!d) return null;
  if (d.length === 11) return cpfValido(d) ? null : "CPF inválido: confira os dígitos.";
  if (d.length === 14) return cnpjValido(d) ? null : "CNPJ inválido: confira os dígitos.";
  return "Digite um CPF (11 dígitos) ou um CNPJ (14 dígitos).";
}

/** 00000-000 */
export function formatarCep(v: string | null | undefined) {
  const d = soDigitos(v).slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

export function enderecoCompleto(c: {
  logradouro?: string | null; numero?: string | null; complemento?: string | null; bairro?: string | null;
  cidade?: string | null; uf?: string | null; cep?: string | null;
}) {
  const rua = [c.logradouro, c.numero].filter(Boolean).join(", ");
  const linha1 = [rua, c.complemento].filter(Boolean).join(" - ");
  const cidade = c.cidade ? `${c.cidade}${c.uf ? `/${c.uf}` : ""}` : c.uf ?? "";
  const partes = [linha1, c.bairro, cidade, c.cep ? `CEP ${formatarCep(c.cep)}` : ""].filter(Boolean);
  return partes.length ? partes.join(" · ") : null;
}
