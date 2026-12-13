import Image from "next/image";
import Link from "next/link";
import { FormEsqueci } from "./FormEsqueci";

export const metadata = { title: "Esqueci minha senha · CRM Grupo RL" };

export default function Esqueci() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 bg-[radial-gradient(ellipse_at_top,_#1b5c2e_0%,_#0a0a0a_60%)] p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Image src="/logos/grupo-rl.png" alt="Grupo RL" width={80} height={80} className="h-20 w-20 rounded-2xl bg-black object-contain p-2" />
          <h1 className="text-lg font-semibold text-stone-800">Esqueci minha senha</h1>
          <p className="text-center text-sm text-stone-500">Informe seu e-mail e enviaremos um link para você criar uma nova senha.</p>
        </div>
        <FormEsqueci />
        <p className="mt-4 text-center text-sm"><Link href="/login" className="text-marca-700 hover:underline">Voltar para o login</Link></p>
      </div>
    </main>
  );
}
