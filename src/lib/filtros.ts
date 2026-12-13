export type Filtros = { q: string; tipo: string; estado: string };

type Parametros = Record<string, string | string[] | undefined>;

function primero(valor: string | string[] | undefined) {
  const texto = Array.isArray(valor) ? valor[0] : valor;
  return (texto ?? "").trim();
}

// Lee los filtros de la dirección de la página
export function leerFiltros(params: Parametros): Filtros {
  return {
    q: primero(params.q).slice(0, 100),
    tipo: primero(params.tipo),
    estado: primero(params.estado),
  };
}

// Construye la condición de búsqueda para Supabase.
// Se quitan los caracteres que romperían la sintaxis del filtro.
export function condicionBusqueda(q: string) {
  const limpio = q.replace(/[,()%*\\"]/g, " ").trim();
  if (!limpio) return null;

  return ["nombre", "marca", "modelo", "numero_serie"]
    .map((campo) => `${campo}.ilike.%${limpio}%`)
    .join(",");
}