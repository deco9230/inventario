import Link from "next/link";
import BotonBorrarOrdenador from "@/components/BotonBorrarOrdenador";
import Filtros from "@/components/Filtros";
import { condicionBusqueda, leerFiltros } from "@/lib/filtros";
import { createClient } from "@/lib/supabase/server";
import { ESTADOS, TIPOS_ORDENADOR, etiquetaDe, type Ordenador } from "@/lib/tipos";

export default async function OrdenadoresPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filtros = leerFiltros(await searchParams);
  const hayFiltros = Boolean(filtros.q || filtros.tipo || filtros.estado);

  const supabase = await createClient();

  let consulta = supabase
    .from("ordenadores")
    .select("*")
    .order("creado_en", { ascending: false });
  const busqueda = condicionBusqueda(filtros.q);
  if (busqueda) consulta = consulta.or(busqueda);
  if (filtros.tipo) consulta = consulta.eq("tipo", filtros.tipo);
  if (filtros.estado) consulta = consulta.eq("estado", filtros.estado);

  const { data, error } = await consulta;
  const ordenadores = (data ?? []) as Ordenador[];

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Ordenadores</h1>
        <Link
          href="/ordenadores/nuevo"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Nuevo ordenador
        </Link>
      </div>

      <Filtros tabla="ordenadores" tipos={TIPOS_ORDENADOR} valores={filtros} />

      {error && (
        <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudo cargar el listado.
        </p>
      )}

      {!error && ordenadores.length === 0 && (
        <p className="mt-6 rounded-md border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">
          {hayFiltros
            ? "No hay ordenadores que coincidan con la búsqueda."
            : "Aún no tienes ordenadores. Añade el primero con el botón «Nuevo ordenador»."}
        </p>
      )}

      {ordenadores.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {ordenadores.map((o) => (
            <li key={o.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold text-slate-900">{o.nombre}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                  {etiquetaDe(ESTADOS, o.estado)}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {etiquetaDe(TIPOS_ORDENADOR, o.tipo)}
                {(o.marca || o.modelo) && ` · ${[o.marca, o.modelo].filter(Boolean).join(" ")}`}
              </p>
              {o.ubicacion && (
                <p className="mt-1 text-sm text-slate-500">Ubicación: {o.ubicacion}</p>
              )}
              <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3">
                <Link
                  href={`/ordenadores/${o.id}/editar`}
                  className="text-sm text-slate-700 hover:text-slate-900"
                >
                  Editar
                </Link>
                <BotonBorrarOrdenador id={o.id} nombre={o.nombre} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}