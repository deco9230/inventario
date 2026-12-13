"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ESTADOS, TIPOS_ORDENADOR } from "@/lib/tipos";

export type EstadoFormulario = { error: string | null };

// Devuelve el texto limpio, o null si está vacío
function texto(formData: FormData, campo: string) {
  const valor = formData.get(campo);
  if (typeof valor !== "string") return null;
  const limpio = valor.trim();
  return limpio === "" ? null : limpio;
}

// Valida y construye los datos a guardar. Devuelve un error o los datos.
function leerFormulario(formData: FormData) {
  const nombre = texto(formData, "nombre");
  if (!nombre) return { error: "El nombre es obligatorio." } as const;

  const tipo = texto(formData, "tipo") ?? "sobremesa";
  const estado = texto(formData, "estado") ?? "en_uso";

  if (!TIPOS_ORDENADOR.some((t) => t.valor === tipo)) {
    return { error: "El tipo no es válido." } as const;
  }
  if (!ESTADOS.some((e) => e.valor === estado)) {
    return { error: "El estado no es válido." } as const;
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
      sistema_operativo: texto(formData, "sistema_operativo"),
      ubicacion: texto(formData, "ubicacion"),
    },
  } as const;
}

export async function crearOrdenador(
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

  const { error } = await supabase.from("ordenadores").insert(resultado.datos);

  if (error) {
    console.error("Error al insertar ordenador:", error);
    return { error: "No se pudo guardar el ordenador. Inténtalo de nuevo." };
  }

  revalidatePath("/ordenadores");
  redirect("/ordenadores");
}

export async function actualizarOrdenador(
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
    .from("ordenadores")
    .update(resultado.datos)
    .eq("id", id);

  if (error) {
    console.error("Error al actualizar ordenador:", error);
    return { error: "No se pudo guardar los cambios. Inténtalo de nuevo." };
  }

  revalidatePath("/ordenadores");
  redirect("/ordenadores");
}

export async function borrarOrdenador(id: string): Promise<EstadoFormulario> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("ordenadores").delete().eq("id", id);

  if (error) {
    console.error("Error al borrar ordenador:", error);
    return { error: "No se pudo borrar el ordenador." };
  }

  revalidatePath("/ordenadores");
  return { error: null };
}