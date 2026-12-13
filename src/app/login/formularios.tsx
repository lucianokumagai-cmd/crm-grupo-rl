"use client";

import Link from "next/link";
import { useActionState } from "react";
import { configurarPrimeiroUsuario, entrar } from "./actions";

export function FormLogin() {
  const [estado, acao, pendente] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="space-y-4">
      <div>
        <label className="rotulo" htmlFor="email">E-mail</label>
        <input className="campo" id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <label className="rotulo" htmlFor="senha">Senha</label>
        <input className="campo" id="senha" name="senha" type="password" required autoComplete="current-password" />
      </div>
      {estado?.erro && <p className="text-sm text-rose-700">{estado.erro}</p>}
      <button className="botao w-full" disabled={pendente}>{pendente ? "Entrando…" : "Entrar"}</button>
      <p className="text-center text-sm">
        <Link href="/login/esqueci" className="text-marca-700 hover:underline">Esqueci minha senha</Link>
      </p>
    </form>
  );
}

export function FormConfiguracao() {
  const [estado, acao, pendente] = useActionState(configurarPrimeiroUsuario, undefined);
  return (
    <form action={acao} className="space-y-4">
      <p className="rounded-md bg-marca-50 p-3 text-sm text-marca-900">
        Primeiro acesso: crie a conta da Diretoria. Depois, os demais usuários são criados dentro do sistema.
      </p>
      <div>
        <label className="rotulo" htmlFor="nome">Nome</label>
        <input className="campo" id="nome" name="nome" required />
      </div>
      <div>
        <label className="rotulo" htmlFor="email">E-mail</label>
        <input className="campo" id="email" name="email" type="email" required />
      </div>
      <div>
        <label className="rotulo" htmlFor="senha">Senha (mínimo 8 caracteres)</label>
        <input className="campo" id="senha" name="senha" type="password" required minLength={8} />
      </div>
      {estado?.erro && <p className="text-sm text-rose-700">{estado.erro}</p>}
      {estado?.aviso && <p className="text-sm text-marca-700">{estado.aviso}</p>}
      <button className="botao w-full" disabled={pendente}>{pendente ? "Criando…" : "Criar conta da Diretoria"}</button>
    </form>
  );
}
