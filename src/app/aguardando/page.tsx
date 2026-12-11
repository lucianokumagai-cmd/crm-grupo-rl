import { sair } from "@/app/login/actions";

export default function Aguardando() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="cartao max-w-md text-center">
        <h1 className="mb-2 text-lg font-semibold">Acesso pendente</h1>
        <p className="mb-4 text-sm text-stone-600">Sua conta ainda não foi liberada. Peça à Diretoria para ativar seu acesso.</p>
        <form action={sair}><button className="botao-sec">Sair</button></form>
      </div>
    </main>
  );
}
