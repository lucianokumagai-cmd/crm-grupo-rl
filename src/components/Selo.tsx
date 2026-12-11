import Image from "next/image";
import { EMPRESAS, type Empresa } from "@/lib/dominio";

export function SeloEmpresa({ empresa, comLogo = false }: { empresa: Empresa; comLogo?: boolean }) {
  const e = EMPRESAS.find((x) => x.id === empresa)!;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-white ${e.cor}`}>
      {comLogo && <Image src={e.icone} alt="" width={16} height={16} className={`h-4 w-4 rounded-full object-contain ${empresa === "rl" ? "bg-black" : "bg-white"}`} />}
      {e.nome}
    </span>
  );
}
