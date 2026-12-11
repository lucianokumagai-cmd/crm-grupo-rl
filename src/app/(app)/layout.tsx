import Image from "next/image";
import Link from "next/link";
import { exigirAtivo } from "@/lib/auth";
import { nomeCargo } from "@/lib/dominio";
import { Navegacao } from "@/components/Navegacao";
import { sair } from "@/app/login/actions";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const { perfil } = await exigirAtivo();
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex flex-col gap-4 bg-neutral-950 p-4 text-white md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logos/grupo-rl.png" alt="Grupo RL" width={44} height={44} className="h-11 w-11 object-contain" />
          <div className="leading-tight">
            <div className="font-semibold">Grupo RL</div>
            <div className="text-xs text-neutral-400">CRM</div>
          </div>
        </Link>
        <Navegacao diretoria={perfil.cargo === "diretoria"} />
        <div className="mt-auto hidden border-t border-white/10 pt-3 text-sm md:block">
          <Link href="/perfil" className="block hover:underline">{perfil.nome}</Link>
          <div className="text-xs text-neutral-400">{nomeCargo(perfil.cargo)}</div>
          <form action={sair} className="mt-2"><button className="text-xs text-neutral-400 hover:text-white">Sair</button></form>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
