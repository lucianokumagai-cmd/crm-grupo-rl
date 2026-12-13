"use client";

import { useFormStatus } from "react-dom";

// Botão de envio que fica desativado enquanto o formulário é salvo (evita cadastro duplicado por clique duplo).
export function BotaoEnviar({ children, className = "botao", pendente = "Salvando…" }: { children: React.ReactNode; className?: string; pendente?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {pending ? pendente : children}
    </button>
  );
}
