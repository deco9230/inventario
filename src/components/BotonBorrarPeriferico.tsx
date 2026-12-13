"use client";

import { useState, useTransition } from "react";
import { borrarPeriferico } from "@/app/(app)/perifericos/actions";

type Props = {
  id: string;
  nombre: string;
};

export default function BotonBorrarPeriferico({ id, nombre }: Props) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function manejarClic() {
    const confirmado = window.confirm(`¿Borrar «${nombre}»?`);
    if (!confirmado) return;

    setError(null);
    iniciarTransicion(async () => {
      const resultado = await borrarPeriferico(id);
      setError(resultado.error);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={manejarClic}
        disabled={pendiente}
        className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        {pendiente ? "Borrando..." : "Borrar"}
      </button>
      {error && <span className="text-sm text-red-600">{error}</span>}
    </>
  );
}