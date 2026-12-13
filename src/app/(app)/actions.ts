"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAtivo, exigirDiretoria } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { dataDaquiA, erroDocumento, soDigitos, type Cargo, type Etapa } from "@/lib/dominio";

const txt = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};

function valorDe(f: FormData) {
  const bruto = txt(f, "valor");
  if (bruto == null) return null;
  // aceita "12.500,00" e "12500.00"
  const n = Number(bruto.includes(",") ? bruto.replace(/\./g, "").replace(",", ".") : bruto);
  return Number.isFinite(n) ? n : null;
}

// Clientes ------------------------------------------------------------------
function dadosCliente(f: FormData) {
  return {
    nome: txt(f, "nome") ?? "",
    tipo: txt(f, "tipo") ?? "PJ",
    documento: soDigitos(txt(f, "documento")) || null,
    contato_nome: txt(f, "contato_nome"),
    email: txt(f, "email"),
    telefone: soDigitos(txt(f, "telefone")) || null,
    cep: soDigitos(txt(f, "cep")) || null,
    logradouro: txt(f, "logradouro"),
    numero: txt(f, "numero"),
    complemento: txt(f, "complemento"),
    bairro: txt(f, "bairro"),
    cidade: txt(f, "cidade"),
    uf: txt(f, "uf"),
    observacoes: txt(f, "observacoes"),
  };
}

export type EstadoCliente = { erro?: string } | undefined;

export async function salvarCliente(_: EstadoCliente, f: FormData): Promise<EstadoCliente> {
  const { supabase } = await exigirAtivo();
  const id = txt(f, "id");
  const dados = dadosCliente(f);
  if (!dados.nome) return { erro: "Informe o nome do cliente." };
  const erroDoc = erroDocumento(dados.documento);
  if (erroDoc) return { erro: erroDoc };

  if (dados.documento) {
    let q = supabase.from("clientes").select("id, nome").eq("documento", dados.documento).limit(1);
    if (id) q = q.neq("id", id);
    const { data: existente } = await q.maybeSingle();
    if (existente) return { erro: `Já existe um cliente com esse ${dados.documento.length === 11 ? "CPF" : "CNPJ"}: ${existente.nome}.` };
  }

  let clienteId = id;
  if (id) {
    const { error } = await supabase.from("clientes").update(dados).eq("id", id);
    if (error) return { erro: traduzErro(error) };
  } else {
    const { data, error } = await supabase.from("clientes").insert(dados).select("id").single();
    if (error) return { erro: traduzErro(error) };
    clienteId = data.id;
  }
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${clienteId}`);
  redirect(`/clientes/${clienteId}`);
}

function traduzErro(error: { code?: string; message: string }) {
  if (error.code === "23505") return "Já existe um cliente com esse CPF/CNPJ.";
  return `Não foi possível salvar: ${error.message}`;
}

export async function excluirCliente(f: FormData) {
  const { supabase } = await exigirDiretoria();
  const { error } = await supabase.from("clientes").delete().eq("id", txt(f, "id")!);
  if (error) throw new Error(error.message);
  revalidatePath("/clientes");
  redirect("/clientes");
}

// Negócios ------------------------------------------------------------------
export async function salvarNegocio(f: FormData) {
  const { supabase, veValores } = await exigirAtivo();
  const id = txt(f, "id");
  const etapa = (txt(f, "etapa") ?? "contato") as Etapa;
  const fechado = etapa === "ganho" || etapa === "perdido";
  const dados = {
    cliente_id: txt(f, "cliente_id")!,
    empresa: txt(f, "empresa") ?? "rl",
    titulo: txt(f, "titulo") ?? "",
    servico: txt(f, "servico"),
    etapa,
    responsavel_id: txt(f, "responsavel_id"),
    previsao_fechamento: txt(f, "previsao_fechamento"),
    data_fechamento: fechado ? (txt(f, "data_fechamento") ?? dataDaquiA(0)) : null,
    motivo_perda: etapa === "perdido" ? txt(f, "motivo_perda") : null,
    observacoes: txt(f, "observacoes"),
  };

  let negocioId = id;
  if (id) {
    const { error } = await supabase.from("negocios").update(dados).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase.from("negocios").insert(dados).select("id").single();
    if (error) throw new Error(error.message);
    negocioId = data.id;
  }

  if (veValores && f.has("valor")) {
    const valor = valorDe(f);
    if (valor == null) {
      await supabase.from("negocio_valores").delete().eq("negocio_id", negocioId!);
    } else {
      const { error } = await supabase.from("negocio_valores").upsert({ negocio_id: negocioId!, valor });
      if (error) throw new Error(error.message);
    }
  }

  revalidatePath("/", "layout");
  redirect(`/negocios/${negocioId}`);
}

export async function moverEtapa(negocioId: string, etapa: Etapa) {
  const { supabase } = await exigirAtivo();
  const fechado = etapa === "ganho" || etapa === "perdido";
  const { error } = await supabase
    .from("negocios")
    .update({ etapa, data_fechamento: fechado ? dataDaquiA(0) : null })
    .eq("id", negocioId);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function excluirNegocio(f: FormData) {
  const { supabase } = await exigirDiretoria();
  const { error } = await supabase.from("negocios").delete().eq("id", txt(f, "id")!);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/funil");
}

export async function registrarInteracao(f: FormData) {
  const { supabase, perfil } = await exigirAtivo();
  const texto = txt(f, "texto");
  if (!texto) return;
  const negocio_id = txt(f, "negocio_id");
  const { error } = await supabase.from("interacoes").insert({
    negocio_id,
    cliente_id: txt(f, "cliente_id")!,
    autor_id: perfil.id,
    texto,
  });
  if (error) throw new Error(error.message);
  revalidatePath(negocio_id ? `/negocios/${negocio_id}` : `/clientes/${txt(f, "cliente_id")}`);
}

// Licenças ------------------------------------------------------------------
export async function salvarLicenca(f: FormData) {
  const { supabase } = await exigirAtivo();
  const id = txt(f, "id");
  const dados = {
    cliente_id: txt(f, "cliente_id")!,
    negocio_id: txt(f, "negocio_id"),
    empresa: txt(f, "empresa") ?? "rl",
    tipo: txt(f, "tipo") ?? "Outro",
    numero: txt(f, "numero"),
    orgao: txt(f, "orgao"),
    processo: txt(f, "processo"),
    empreendimento: txt(f, "empreendimento"),
    data_emissao: txt(f, "data_emissao"),
    data_vencimento: txt(f, "data_vencimento")!,
    responsavel_id: txt(f, "responsavel_id"),
    observacoes: txt(f, "observacoes"),
  };
  if (id) {
    const { error } = await supabase.from("licencas").update(dados).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("licencas").insert(dados);
    if (error) throw new Error(error.message);
  }
  revalidatePath("/", "layout");
  redirect(txt(f, "voltar") ?? "/licencas");
}

export async function excluirLicenca(f: FormData) {
  const { supabase } = await exigirDiretoria();
  const { error } = await supabase.from("licencas").delete().eq("id", txt(f, "id")!);
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect("/licencas");
}

// Usuários (Diretoria) ------------------------------------------------------
export type EstadoUsuario = { erro?: string; ok?: string } | undefined;

export async function criarUsuario(_: EstadoUsuario, f: FormData): Promise<EstadoUsuario> {
  await exigirDiretoria();
  const email = txt(f, "email");
  const nome = txt(f, "nome");
  const senha = txt(f, "senha");
  const cargo = (txt(f, "cargo") ?? "assistente") as Cargo;
  if (!email || !nome || !senha) return { erro: "Preencha nome, e-mail e senha provisória." };
  if (senha.length < 8) return { erro: "A senha provisória precisa ter pelo menos 8 caracteres." };

  let admin;
  try {
    admin = createAdminClient();
  } catch {
    return { erro: "Falta configurar a chave SUPABASE_SERVICE_ROLE_KEY na Vercel." };
  }
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome },
  });
  if (error) return { erro: error.message.includes("already") ? "Já existe um usuário com esse e-mail." : error.message };

  const { error: e2 } = await admin.from("profiles").update({ nome, cargo, ativo: true }).eq("id", data.user.id);
  if (e2) return { erro: e2.message };
  revalidatePath("/usuarios");
  return { ok: `Usuário ${nome} criado. Envie a ele o e-mail e a senha provisória.` };
}

export async function atualizarUsuario(f: FormData) {
  const { supabase, perfil } = await exigirDiretoria();
  const id = txt(f, "id")!;
  const cargo = txt(f, "cargo") as Cargo;
  const ativo = f.get("ativo") === "on";
  if (id === perfil.id && (cargo !== "diretoria" || !ativo)) {
    throw new Error("Você não pode remover o seu próprio acesso de Diretoria.");
  }
  const { error } = await supabase.from("profiles").update({ cargo, ativo }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/usuarios");
}

export async function alterarSenha(_: EstadoUsuario, f: FormData): Promise<EstadoUsuario> {
  const { supabase } = await exigirAtivo();
  const senha = txt(f, "senha");
  if (!senha || senha.length < 8) return { erro: "A nova senha precisa ter pelo menos 8 caracteres." };
  if (senha !== txt(f, "confirmacao")) return { erro: "As senhas não conferem." };
  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) return { erro: error.message };
  return { ok: "Senha alterada." };
}
