import { exigirAtivo } from "@/lib/auth";
import { nomeCargo } from "@/lib/dominio";
import { Cabecalho } from "@/components/Cabecalho";
import { sair } from "@/app/login/actions";
import { FormSenha } from "./FormSenha";

export default async function Perfil() {
  const { perfil } = await exigirAtivo();
  return (
    <>
      <Cabecalho titulo={perfil.nome} subtitulo={`${perfil.email} · ${nomeCargo(perfil.cargo)}`}>
        <form action={sair}><button className="botao-sec">Sair</button></form>
      </Cabecalho>
      <FormSenha />
    </>
  );
}
