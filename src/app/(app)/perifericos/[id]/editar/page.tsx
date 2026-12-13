import { notFound } from "next/navigation";
import FormularioPeriferico from "@/components/FormularioPeriferico";
import { createClient } from "@/lib/supabase/server";
import type { OrdenadorBasico, Periferico } from "@/lib/tipos";
import { actualizarPeriferico } from "../../actions";

export default async function EditarPerifericoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [perifericoRes, ordenadoresRes] = await Promise.all([
    supabase.from("perifericos").select("*").eq("id", id).maybeSingle(),
    supabase.from("ordenadores").select("id, nombre").order("nombre"),
  ]);

  if (!perifericoRes.data) notFound();

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Editar periférico</h1>
      <FormularioPeriferico
        accion={actualizarPeriferico.bind(null, id)}
        ordenadores={(ordenadoresRes.data ?? []) as OrdenadorBasico[]}
        periferico={perifericoRes.data as Periferico}
        textoBoton="Guardar cambios"
      />
    </section>
  );
}