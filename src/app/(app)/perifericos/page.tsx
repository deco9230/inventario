import Link from "next/link";
import BotonBorrarPeriferico from "@/components/BotonBorrarPeriferico";
import Filtros from "@/components/Filtros";
import { condicionBusqueda, leerFiltros } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";
import {
  ESTADOS,
  TIPOS_PERIFERICO,
  etiquetaDe,
  type OrdenadorBasico,
  type Periferico,
} from "@/lib/tipos";

export default async function PerifericosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filtros = leerFiltros(await searchParams);
  const hayFiltros = Boolean(filtros.q || filtros.tipo || filtros.estado);

  const supabase = await createClient();

  let consulta = supabase
    .from("perifericos")
    .select("*")
    .order("creado_en", { ascending: false });
  const busqueda = condicionBusqueda(filtros.q);
  if (busqueda) consulta = consulta.or(busqueda);
  if (filtros.tipo) consulta = consulta.eq("tipo", filtros.tipo);
  if (filtros.estado) consulta = consulta.eq("estado", filtros.estado);

  const [perifericosRes, ordenadoresRes] = await Promise.all([
    consulta,
    supabase.from("ordenadores").select("id, nombre"),
  ]);

  const perifericos = (perifericosRes.data ?? []) as Periferico[];
  const ordenadores = (ordenadoresRes.data ?? []) as OrdenadorBasico[];
  const nombresOrdenador = new Map(ordenadores.map((o) => [o.id, o.nombre]));

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Periféricos</h1>
        <Link
          href="/perifericos/nuevo"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Nuevo periférico
        </Link>
      </div>

      <Filtros tabla="perifericos" tipos={TIPOS_PERIFERICO} valores={filtros} />

      {perifericosRes.error && (
        <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el listado.
        </p>
      )}

      {!perifericosRes.error && perifericos.length === 0 && (
        <p className="mt-6 rounded-md border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
          {hayFiltros
            ? "No hay periféricos que coincidan con la búsqueda."
            : "Aún no tienes periféricos. Añade el primero con el botón «Nuevo periférico»."}
        </p>
      )}

      {perifericos.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {perifericos.map((p) => (
            <li key={p.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900">{p.nombre}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                  {etiquetaDe(ESTADOS, p.estado)}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {etiquetaDe(TIPOS_PERIFERICO, p.tipo)}
                {(p.marca || p.modelo) && ` · ${[p.marca, p.modelo].filter(Boolean).join(" ")}`}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {p.ordenador_id
                  ? `Conectado a: ${nombresOrdenador.get(p.ordenador_id) ?? "—"}`
                  : "Sin asignar"}
              </p>
              <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3">
                <Link
                  href={`/perifericos/${p.id}/editar`}
                  className="text-sm text-slate-700 hover:text-slate-900"
                >
                  Editar
                </Link>
                <BotonBorrarPeriferico id={p.id} nombre={p.nombre} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}