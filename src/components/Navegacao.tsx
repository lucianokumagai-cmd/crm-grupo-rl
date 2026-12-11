"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/", nome: "Painel" },
  { href: "/funil", nome: "Funil" },
  { href: "/clientes", nome: "Clientes" },
  { href: "/licencas", nome: "Licenças" },
];

export function Navegacao({ diretoria }: { diretoria: boolean }) {
  const path = usePathname();
  const itens = diretoria ? [...ITENS, { href: "/usuarios", nome: "Usuários" }] : ITENS;
  return (
    <nav className="flex gap-1 overflow-x-auto md:flex-col">
      {itens.map((i) => {
        const ativo = i.href === "/" ? path === "/" : path.startsWith(i.href) || (i.href === "/funil" && path.startsWith("/negocios"));
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap ${
              ativo ? "bg-marca-600 text-white" : "text-neutral-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {i.nome}
          </Link>
        );
      })}
    </nav>
  );
}
