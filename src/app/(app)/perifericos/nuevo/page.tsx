import FormularioPeriferico from "@/components/FormularioPeriferico";
import { createClient } from "@/lib/supabase/server";
import type { OrdenadorBasico } from "@/lib/tipos";
import { crearPeriferico } from "../actions";

export default async function NuevoPerifericoPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ordenadores")
    .select("id, nombre")
    .order("nombre");

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Nuevo periférico</h1>
      <FormularioPeriferico
        accion={crearPeriferico}
        ordenadores={(data ?? []) as OrdenadorBasico[]}
        textoBoton="Guardar"
      />
    </section>
  );
}