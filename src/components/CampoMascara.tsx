"use client";

import { useState } from "react";
import { formatarDocumento, formatarTelefone } from "@/lib/dominio";

const MASCARAS = { documento: formatarDocumento, telefone: formatarTelefone };

export function CampoMascara({
  name, mascara, defaultValue, placeholder,
}: { name: string; mascara: keyof typeof MASCARAS; defaultValue?: string | null; placeholder?: string }) {
  const fmt = MASCARAS[mascara];
  const [valor, setValor] = useState(fmt(defaultValue));
  return (
    <input
      name={name}
      className="campo"
      inputMode="numeric"
      placeholder={placeholder}
      value={valor}
      onChange={(e) => setValor(fmt(e.target.value))}
    />
  );
}
