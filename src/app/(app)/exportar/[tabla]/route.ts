import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { condicionBusqueda, leerFiltros } from "@/lib/filtros";
import {
  ESTADOS,
  TIPOS_COMPONENTE,
  TIPOS_ORDENADOR,
  TIPOS_PERIFERICO,
  etiquetaDe,
} from "@/lib/tipos";

const NOMBRES = ["ordenadores", "componentes", "perifericos"] as const;
type Tabla = (typeof NOMBRES)[number];

type Configuracion = {
  tipos: readonly { valor: string; etiqueta: string }[];
  extra: [string, string][];
  conOrdenador: boolean;
};

const TABLAS: Record<Tabla, Configuracion> = {
  ordenadores: {
    tipos: TIPOS_ORDENADOR,
    extra: [
      ["sistema_operativo", "Sistema operativo"],
      ["ubicacion", "Ubicación"],
    ],
    conOrdenador: false,
  },
  componentes: { tipos: TIPOS_COMPONENTE, extra: [], conOrdenador: true },
  perifericos: { tipos: TIPOS_PERIFERICO, extra: [], conOrdenador: true },
};

// Cada valor va entre comillas. Si empieza por = + - @ se neutraliza,
// para que Excel no lo interprete como una fórmula.
function celda(valor: unknown) {
  let texto = valor === null || valor === undefined ? "" : String(valor);
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
}

export async function GET(
  request: NextRequest,
  contexto: { params: Promise<{ tabla: string }> }
) {
  const { tabla } = await contexto.params;
  if (!NOMBRES.includes(tabla as Tabla)) {
    return new Response("Tabla no válida", { status: 404 });
  }
  const nombreTabla = tabla as Tabla;
  const config = TABLAS[nombreTabla];

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("No autorizado", { status: 401 });

  const filtros = leerFiltros(Object.fromEntries(request.nextUrl.searchParams));

  let consulta = supabase
    .from(nombreTabla)
    .select("*")
    .order("creado_en", { ascending: false });
  const busqueda = condicionBusqueda(filtros.q);
  if (busqueda) consulta = consulta.or(busqueda);
  if (filtros.tipo) consulta = consulta.eq("tipo", filtros.tipo);
  if (filtros.estado) consulta = consulta.eq("estado", filtros.estado);

  const { data, error } = await consulta;
  if (error) {
    console.error("Error al exportar:", error);
    return new Response("No se pudo exportar", { status: 500 });
  }

  const filas = (data ?? []) as Record<string, unknown>[];

  // Nombre del ordenador asignado (solo componentes y periféricos)
  const nombresOrdenador = new Map<string, string>();
  if (config.conOrdenador) {
    const { data: ordenadores } = await supabase.from("ordenadores").select("id, nombre");
    (ordenadores ?? []).forEach((o: { id: string; nombre: string }) =>
      nombresOrdenador.set(o.id, o.nombre)
    );
  }

  const cabecera = [
    "Nombre",
    "Tipo",
    "Estado",
    "Marca",
    "Modelo",
    "Número de serie",
    "Fecha de compra",
    ...config.extra.map(([, etiqueta]) => etiqueta),
    ...(config.conOrdenador ? ["Ordenador"] : []),
    "Notas",
    "Creado",
  ];

  const lineas = filas.map((fila) =>
    [
      fila.nombre,
      etiquetaDe(config.tipos, String(fila.tipo)),
      etiquetaDe(ESTADOS, String(fila.estado)),
      fila.marca,
      fila.modelo,
      fila.numero_serie,
      fila.fecha_compra,
      ...config.extra.map(([campo]) => fila[campo]),
      ...(config.conOrdenador
        ? [fila.ordenador_id ? nombresOrdenador.get(String(fila.ordenador_id)) ?? "" : ""]
        : []),
      fila.notas,
      fila.creado_en,
    ]
      .map(celda)
      .join(";")
  );

  // BOM al principio para que Excel respete las tildes; ";" porque Excel en español lo espera
  const csv = "\uFEFF" + [cabecera.map(celda).join(";"), ...lineas].join("\r\n");
  const fecha = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombreTabla}-${fecha}.csv"`,
    },
  });
}