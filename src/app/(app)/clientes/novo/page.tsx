import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormCliente } from "@/components/FormCliente";

export const metadata = { title: "Novo cliente · CRM Grupo RL" };

export default async function NovoCliente() {
  await exigirAtivo();
  return (
    <>
      <Cabecalho titulo="Novo cliente" />
      <FormCliente cliente={{}} />
    </>
  );
}
