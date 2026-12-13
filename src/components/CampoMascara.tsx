"use client";

import { useState } from "react";
import { erroDocumento, formatarDocumento, formatarTelefone, soDigitos } from "@/lib/dominio";

const MASCARAS = { documento: formatarDocumento, telefone: formatarTelefone };

function erroTelefone(v: string) {
  const d = soDigitos(v);
  if (!d || d.length === 10 || d.length === 11) return null;
  return "Telefone com DDD: 10 ou 11 dígitos.";
}

export function CampoMascara({
  name, mascara, defaultValue, placeholder,
}: { name: string; mascara: keyof typeof MASCARAS; defaultValue?: string | null; placeholder?: string }) {
  const fmt = MASCARAS[mascara];
  const validar = mascara === "documento" ? erroDocumento : erroTelefone;
  const [valor, setValor] = useState(fmt(defaultValue));
  const [tocado, setTocado] = useState(false);
  const erro = validar(valor);
  const mostrar = erro && (tocado || soDigitos(valor).length >= (mascara === "documento" ? 14 : 11));
  return (
    <>
      <input
        name={name}
        className={`campo ${mostrar ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : ""}`}
        inputMode="numeric"
        placeholder={placeholder}
        value={valor}
        aria-invalid={!!mostrar}
        ref={(el) => el?.setCustomValidity(erro ?? "")}
        onChange={(e) => setValor(fmt(e.target.value))}
        onBlur={() => setTocado(true)}
      />
      {mostrar && <p className="mt-1 text-xs text-rose-700">{erro}</p>}
    </>
  );
}
