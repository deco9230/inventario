import Link from "next/link";
import BotonCerrarSesion from "./BotonCerrarSesion";

const enlaces = [
  { href: "/dashboard", texto: "Panel" },
  { href: "/ordenadores", texto: "Ordenadores" },
  { href: "/componentes", texto: "Componentes" },
  { href: "/perifericos", texto: "Periféricos" },
];

export default function Navegacion() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <span className="font-semibold text-slate-900">Inventario</span>
        {enlaces.map((enlace) => (
          <Link
            key={enlace.href}
            href={enlace.href}
            className="text-sm text-slate-600 hover:text-slate-900"
          >
            {enlace.texto}
          </Link>
        ))}
        <BotonCerrarSesion />
      </nav>
    </header>
  );
}