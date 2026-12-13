import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormCliente } from "@/components/FormCliente";

export default async function EditarCliente(props: PageProps<"/clientes/[id]/editar">) {
  const { id } = await props.params;
  const { supabase } = await exigirAtivo();
  const { data } = await supabase.from("clientes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <Cabecalho titulo="Editar cliente" subtitulo={data.nome} />
      <FormCliente cliente={data} />
    </>
  );
}
