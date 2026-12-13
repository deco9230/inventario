import Link from "next/link";
import type { Filtros as ValoresFiltros } from "@/lib/filtros";
import { ESTADOS } from "@/lib/tipos";

type Props = {
  tabla: "ordenadores" | "componentes" | "perifericos";
  tipos: readonly { valor: string; etiqueta: string }[];
  valores: ValoresFiltros;
};

const claseInput =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";

export default function Filtros({ tabla, tipos, valores }: Props) {
  const params = new URLSearchParams();
  if (valores.q) params.set("q", valores.q);
  if (valores.tipo) params.set("tipo", valores.tipo);
  if (valores.estado) params.set("estado", valores.estado);
  const consulta = params.toString();

  const hrefExportar = `/exportar/${tabla}${consulta ? `?${consulta}` : ""}`;

  return (
    <form method="get" action={`/${tabla}`} className="mt-6 space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="q"
          type="search"
          placeholder="Buscar por nombre, marca, modelo o serie"
          defaultValue={valores.q}
          aria-label="Buscar"
          className={claseInput}
        />
        <select name="tipo" defaultValue={valores.tipo} aria-label="Tipo" className={claseInput}>
          <option value="">Todos los tipos</option>
          {tipos.map((t) => (
            <option key={t.valor} value={t.valor}>
              {t.etiqueta}
            </option>
          ))}
        </select>
        <select
          name="estado"
          defaultValue={valores.estado}
          aria-label="Estado"
          className={claseInput}
        >
          <option value="">Todos los estados</option>
          {ESTADOS.map((e) => (
            <option key={e.valor} value={e.valor}>
              {e.etiqueta}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Filtrar
        </button>
        {consulta && (
          <Link
            href={`/${tabla}`}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Limpiar
          </Link>
        )}
        {/* Es una descarga, por eso es un <a> normal y no un <Link> */}
        <a
          href={hrefExportar}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Exportar CSV
        </a>
      </div>
    </form>
  );
}