import { notFound } from "next/navigation";
import { exigirAtivo } from "@/lib/auth";
import { Cabecalho } from "@/components/Cabecalho";
import { FormNegocio, type NegocioForm } from "@/components/FormNegocio";

export default async function EditarNegocio(props: PageProps<"/negocios/[id]/editar">) {
  const { id } = await props.params;
  const { supabase, veValores } = await exigirAtivo();
  const [{ data: negocio }, { data: clientes }, { data: usuarios }, { data: valor }] = await Promise.all([
    supabase.from("negocios").select("*").eq("id", id).maybeSingle(),
    supabase.from("clientes").select("id, nome").order("nome"),
    supabase.from("profiles").select("id, nome").eq("ativo", true).order("nome"),
    veValores ? supabase.from("negocio_valores").select("valor").eq("negocio_id", id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  if (!negocio) notFound();
  return (
    <>
      <Cabecalho titulo="Editar negócio" subtitulo={negocio.titulo} />
      <FormNegocio
        negocio={{ ...(negocio as NegocioForm), valor: valor ? Number(valor.valor) : null }}
        clientes={clientes ?? []}
        usuarios={usuarios ?? []}
        veValores={veValores}
      />
    </>
  );
}
