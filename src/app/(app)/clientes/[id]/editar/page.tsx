import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormCliente } from "@/components/FormCliente";
import { excluirCliente } from "../../../actions";

export default async function EditarCliente(props: PageProps<"/clientes/[id]/editar">) {
  const { id } = await props.params;
  const { supabase, perfil } = await exigirAtivo();
  const { data } = await supabase.from("clientes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <Cabecalho titulo="Editar cliente" subtitulo={data.nome} />
      <FormCliente cliente={data} />
      {perfil.cargo === "diretoria" && (
        <form action={excluirCliente} className="mt-4">
          <input type="hidden" name="id" value={id} />
          <button className="text-sm text-rose-700 hover:underline">Excluir cliente (apaga também negócios e licenças dele)</button>
        </form>
      )}
    </>
  );
}
