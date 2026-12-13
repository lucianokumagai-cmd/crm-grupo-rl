import Image from "next/image";
import { getPerfil } from "@/lib/auth";
import { FormNovaSenha } from "./FormNovaSenha";

export const metadata = { title: "Nova senha · CRM Grupo RL" };

export default async function RedefinirSenha() {
  const { perfil } = await getPerfil();
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 bg-[radial-gradient(ellipse_at_top,_#1b5c2e_0%,_#0a0a0a_60%)] p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Image src="/logos/grupo-rl.png" alt="Grupo RL" width={80} height={80} className="h-20 w-20 rounded-2xl bg-black object-contain p-2" />
          <h1 className="text-lg font-semibold text-stone-800">Criar nova senha</h1>
          <p className="text-sm text-stone-500">{perfil.email}</p>
        </div>
        <FormNovaSenha />
      </div>
    </main>
  );
}
