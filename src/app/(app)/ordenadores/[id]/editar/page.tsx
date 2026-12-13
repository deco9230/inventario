import { notFound } from "next/navigation";
import FormularioOrdenador from "@/components/FormularioOrdenador";
import { createClient } from "@/lib/supabase/server";
import type { Ordenador } from "@/lib/tipos";
import { actualizarOrdenador } from "../../actions";

export default async function EditarOrdenadorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  // RLS garantiza que solo se encuentra si el ordenador es del usuario
  const { data } = await supabase
    .from("ordenadores")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Editar ordenador</h1>
      <FormularioOrdenador
        accion={actualizarOrdenador.bind(null, id)}
        ordenador={data as Ordenador}
        textoBoton="Guardar cambios"
      />
    </section>
  );
}