import { notFound } from "next/navigation";
import FormularioComponente from "@/components/FormularioComponente";
import { createClient } from "@/lib/supabase/server";
import type { Componente, OrdenadorBasico } from "@/lib/tipos";
import { actualizarComponente } from "../../actions";

export default async function EditarComponentePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [componenteRes, ordenadoresRes] = await Promise.all([
    supabase.from("componentes").select("*").eq("id", id).maybeSingle(),
    supabase.from("ordenadores").select("id, nombre").order("nombre"),
  ]);

  if (!componenteRes.data) notFound();

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Editar componente</h1>
      <FormularioComponente
        accion={actualizarComponente.bind(null, id)}
        ordenadores={(ordenadoresRes.data ?? []) as OrdenadorBasico[]}
        componente={componenteRes.data as Componente}
        textoBoton="Guardar cambios"
      />
    </section>
  );
}