"use client";

import { useTransition } from "react";
import { borrarOrdenador } from "@/app/(app)/ordenadores/actions";

type Props = {
  id: string;
  nombre: string;
};

export default function BotonBorrarOrdenador({ id, nombre }: Props) {
  const [pendiente, iniciarTransicion] = useTransition();

  function manejarClic() {
    const confirmado = window.confirm(
      `¿Borrar «${nombre}»? Sus componentes y periféricos quedarán sin asignar.`
    );
    if (!confirmado) return;

    iniciarTransicion(async () => {
      await borrarOrdenador(id);
    });
  }

  return (
    <button
      type="button"
      onClick={manejarClic}
      disabled={pendiente}
      className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
    >
      {pendiente ? "Borrando..." : "Borrar"}
    </button>
  );
}