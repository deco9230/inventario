"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { EstadoFormulario } from "@/app/(app)/perifericos/actions";
import {
  ESTADOS,
  TIPOS_PERIFERICO,
  type OrdenadorBasico,
  type Periferico,
} from "@/lib/tipos";

type Props = {
  accion: (
    estadoPrevio: EstadoFormulario,
    formData: FormData
  ) => Promise<EstadoFormulario>;
  ordenadores: OrdenadorBasico[];
  periferico?: Periferico;
  textoBoton: string;
};

const estadoInicial: EstadoFormulario = { error: null };

const claseInput =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none";
const claseLabel = "block text-sm font-medium text-slate-700";

export default function FormularioPeriferico({
  accion,
  ordenadores,
  periferico,
  textoBoton,
}: Props) {
  const [estado, ejecutar, pendiente] = useActionState(accion, estadoInicial);

  return (
    <form action={ejecutar} className="mt-6 space-y-4">
      <div>
        <label htmlFor="nombre" className={claseLabel}>
          Nombre *
        </label>
        <input
          id="nombre"
          name="nombre"
          required
          defaultValue={periferico?.nombre ?? ""}
          className={claseInput}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="tipo" className={claseLabel}>
            Tipo
          </label>
          <select
            id="tipo"
            name="tipo"
            defaultValue={periferico?.tipo ?? "otro"}
            className={claseInput}
          >
            {TIPOS_PERIFERICO.map((t) => (
              <option key={t.valor} value={t.valor}>
                {t.etiqueta}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="estado" className={claseLabel}>
            Estado
          </label>
          <select
            id="estado"
            name="estado"
            defaultValue={periferico?.estado ?? "en_uso"}
            className={claseInput}
          >
            {ESTADOS.map((e) => (
              <option key={e.valor} value={e.valor}>
                {e.etiqueta}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="ordenador_id" className={claseLabel}>
          Conectado a
        </label>
        <select
          id="ordenador_id"
          name="ordenador_id"
          defaultValue={periferico?.ordenador_id ?? ""}
          className={claseInput}
        >
          <option value="">Sin asignar</option>
          {ordenadores.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="marca" className={claseLabel}>
            Marca
          </label>
          <input
            id="marca"
            name="marca"
            defaultValue={periferico?.marca ?? ""}
            className={claseInput}
          />
        </div>
        <div>
          <label htmlFor="modelo" className={claseLabel}>
            Modelo
          </label>
          <input
            id="modelo"
            name="modelo"
            defaultValue={periferico?.modelo ?? ""}
            className={claseInput}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="numero_serie" className={claseLabel}>
            Número de serie
          </label>
          <input
            id="numero_serie"
            name="numero_serie"
            defaultValue={periferico?.numero_serie ?? ""}
            className={claseInput}
          />
        </div>
        <div>
          <label htmlFor="fecha_compra" className={claseLabel}>
            Fecha de compra
          </label>
          <input
            id="fecha_compra"
            name="fecha_compra"
            type="date"
            defaultValue={periferico?.fecha_compra ?? ""}
            className={claseInput}
          />
        </div>
      </div>

      <div>
        <label htmlFor="notas" className={claseLabel}>
          Notas
        </label>
        <textarea
          id="notas"
          name="notas"
          rows={3}
          defaultValue={periferico?.notas ?? ""}
          className={claseInput}
        />
      </div>

      {estado.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{estado.error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pendiente}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {pendiente ? "Guardando..." : textoBoton}
        </button>
        <Link
          href="/perifericos"
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}