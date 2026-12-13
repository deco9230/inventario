"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ESTADOS, TIPOS_COMPONENTE } from "@/lib/tipos";

export type EstadoFormulario = { error: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function texto(formData: FormData, campo: string) {
  const valor = formData.get(campo);
  if (typeof valor !== "string") return null;
  const limpio = valor.trim();
  return limpio === "" ? null : limpio;
}

function leerFormulario(formData: FormData) {
  const nombre = texto(formData, "nombre");
  if (!nombre) return { error: "El nombre es obligatorio." } as const;

  const tipo = texto(formData, "tipo") ?? "otro";
  const estado = texto(formData, "estado") ?? "en_uso";

  if (!TIPOS_COMPONENTE.some((t) => t.valor === tipo)) {
    return { error: "El tipo no es válido." } as const;
  }
  if (!ESTADOS.some((e) => e.valor === estado)) {
    return { error: "El estado no es válido." } as const;
  }

  const ordenadorId = texto(formData, "ordenador_id");
  if (ordenadorId && !UUID.test(ordenadorId)) {
    return { error: "El ordenador seleccionado no es válido." } as const;
  }

  return {
    datos: {
      nombre,
      marca: texto(formData, "marca"),
      modelo: texto(formData, "modelo"),
      numero_serie: texto(formData, "numero_serie"),
      estado,
      fecha_compra: texto(formData, "fecha_compra"),
      notas: texto(formData, "notas"),
      tipo,
      ordenador_id: ordenadorId,
    },
  } as const;
}

export async function crearComponente(
  _estadoPrevio: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const resultado = leerFormulario(formData);
  if ("error" in resultado) return { error: resultado.error ?? "Datos no válidos." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("componentes").insert(resultado.datos);

  if (error) {
    console.error("Error al insertar componente:", error);
    return { error: "No se pudo guardar el componente. Inténtalo de nuevo." };
  }

  revalidatePath("/componentes");
  redirect("/componentes");
}

export async function actualizarComponente(
  id: string,
  _estadoPrevio: EstadoFormulario,
  formData: FormData
): Promise<EstadoFormulario> {
  const resultado = leerFormulario(formData);
  if ("error" in resultado) return { error: resultado.error ?? "Datos no válidos." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("componentes")
    .update(resultado.datos)
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar componente:", error);
    return { error: "No se pudo guardar los cambios. Inténtalo de nuevo." };
  }

  revalidatePath("/componentes");
  redirect("/componentes");
}

export async function borrarComponente(id: string): Promise<EstadoFormulario> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("componentes").delete().eq("id", id);

  if (error) {
    console.error("Error al borrar componente:", error);
    return { error: "No se pudo borrar el componente." };
  }

  revalidatePath("/componentes");
  return { error: null };
}