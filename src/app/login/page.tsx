import Image from "next/image";
import { createClient } from "@/lib/supabase/server";
import { FormConfiguracao, FormLogin } from "./formularios";

export const metadata = { title: "Entrar · CRM Grupo RL" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const supabase = await createClient();
  const { data: precisa } = await supabase.rpc("precisa_configuracao");

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-950 bg-[radial-gradient(ellipse_at_top,_#1b5c2e_0%,_#0a0a0a_60%)] p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-3">
          <Image src="/logos/grupo-rl.png" alt="Grupo RL" width={112} height={112} className="h-28 w-28 rounded-2xl bg-black object-contain p-2" priority />
          <h1 className="text-lg font-semibold text-stone-800">CRM Grupo RL</h1>
          <div className="flex items-center gap-3 text-xs font-medium text-stone-500">
            <span>RL Ambiental</span>
            <span className="h-4 w-px bg-stone-300" />
            <Image src="/logos/geomapa.jpeg" alt="Geomapa" width={110} height={36} className="h-7 w-auto object-contain" />
          </div>
        </div>
        {sp.erro === "link" && (
          <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-800">O link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”.</p>
        )}
        {precisa ? <FormConfiguracao /> : <FormLogin />}
      </div>
    </main>
  );
}
