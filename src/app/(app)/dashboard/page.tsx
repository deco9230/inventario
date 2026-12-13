import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const [ordenadores, componentes, perifericos, ordAveriados, compAveriados, perAveriados] =
    await Promise.all([
      supabase.from("ordenadores").select("*", { count: "exact", head: true }),
      supabase.from("componentes").select("*", { count: "exact", head: true }),
      supabase.from("perifericos").select("*", { count: "exact", head: true }),
      supabase
        .from("ordenadores")
        .select("*", { count: "exact", head: true })
        .eq("estado", "averiado"),
      supabase
        .from("componentes")
        .select("*", { count: "exact", head: true })
        .eq("estado", "averiado"),
      supabase
        .from("perifericos")
        .select("*", { count: "exact", head: true })
        .eq("estado", "averiado"),
    ]);

  const hayError = [
    ordenadores,
    componentes,
    perifericos,
    ordAveriados,
    compAveriados,
    perAveriados,
  ].some((r) => r.error);

  const totalAveriados =
    (ordAveriados.count ?? 0) + (compAveriados.count ?? 0) + (perAveriados.count ?? 0);

  const tarjetas = [
    { titulo: "Ordenadores", valor: ordenadores.count ?? 0, href: "/ordenadores" },
    { titulo: "Componentes", valor: componentes.count ?? 0, href: "/componentes" },
    { titulo: "Periféricos", valor: perifericos.count ?? 0, href: "/perifericos" },
  ];

  return (
    <section>
      <h1 className="text-2xl font-bold">Panel</h1>
      <p className="mt-1 text-sm text-slate-600">Resumen de tu inventario.</p>

      {hayError && (
        <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          No se pudieron cargar algunos datos. Recarga la página.
        </p>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tarjetas.map((t) => (
          <Link
            key={t.titulo}
            href={t.href}
            className="rounded-lg border border-slate-200 bg-white p-4 hover:border-slate-400"
          >
            <p className="text-sm text-slate-600">{t.titulo}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{t.valor}</p>
          </Link>
        ))}

        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">Averiados</p>
          <p className="mt-1 text-3xl font-bold text-red-800">{totalAveriados}</p>
          <p className="mt-1 text-xs text-red-700">Entre los tres tipos</p>
        </div>
      </div>
    </section>
  );
}