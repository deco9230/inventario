"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ESTADOS, TIPOS_PERIFERICO } from "@/lib/tipos";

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

  if (!TIPOS_PERIFERICO.some((t) => t.valor === tipo)) {
    return { error: "El tipo no es válido." } as const;
  }
  if (!ESTADOS.some((e) => e.valor === estado)) {
    return { error: "El estado no es válido." } as const;
  }

  // Vacío = sin asignar. La base de datos rechaza ordenadores de otro usuario.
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

export async function crearPeriferico(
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

  const { error } = await supabase.from("perifericos").insert(resultado.datos);

  if (error) {
    console.error("Error al insertar periférico:", error);
    return { error: "No se pudo guardar el periférico. Inténtalo de nuevo." };
  }

  revalidatePath("/perifericos");
  redirect("/perifericos");
}

export async function actualizarPeriferico(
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
    .from("perifericos")
    .update(resultado.datos)
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar periférico:", error);
    return { error: "No se pudo guardar los cambios. Inténtalo de nuevo." };
  }

  revalidatePath("/perifericos");
  redirect("/perifericos");
}

export async function borrarPeriferico(id: string): Promise<EstadoFormulario> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("perifericos").delete().eq("id", id);

  if (error) {
    console.error("Error al borrar periférico:", error);
    return { error: "No se pudo borrar el periférico." };
  }

  revalidatePath("/perifericos");
  return { error: null };
}