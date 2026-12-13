import FormularioComponente from "@/components/FormularioComponente";
import { createClient } from "@/lib/supabase/server";
import type { OrdenadorBasico } from "@/lib/tipos";
import { crearComponente } from "../actions";

export default async function NuevoComponentePage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ordenadores")
    .select("id, nombre")
    .order("nombre");

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Nuevo componente</h1>
      <FormularioComponente
        accion={crearComponente}
        ordenadores={(data ?? []) as OrdenadorBasico[]}
        textoBoton="Guardar"
      />
    </section>
  );
}