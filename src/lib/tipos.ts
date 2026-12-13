export const TIPOS_ORDENADOR = [
  { valor: "sobremesa", etiqueta: "Sobremesa" },
  { valor: "portatil", etiqueta: "Portátil" },
  { valor: "servidor", etiqueta: "Servidor" },
  { valor: "otro", etiqueta: "Otro" },
] as const;

export const ESTADOS = [
  { valor: "en_uso", etiqueta: "En uso" },
  { valor: "almacenado", etiqueta: "Almacenado" },
  { valor: "averiado", etiqueta: "Averiado" },
  { valor: "baja", etiqueta: "Baja" },
] as const;

export type Ordenador = {
  id: string;
  nombre: string;
  marca: string | null;
  modelo: string | null;
  numero_serie: string | null;
  estado: string;
  fecha_compra: string | null;
  notas: string | null;
  tipo: string;
  sistema_operativo: string | null;
  ubicacion: string | null;
  creado_en: string;
};

export function etiquetaDe(
  lista: readonly { valor: string; etiqueta: string }[],
  valor: string
) {
  return lista.find((x) => x.valor === valor)?.etiqueta ?? valor;
}
export const TIPOS_COMPONENTE = [
  { valor: "cpu", etiqueta: "CPU" },
  { valor: "ram", etiqueta: "RAM" },
  { valor: "disco", etiqueta: "Disco" },
  { valor: "placa_base", etiqueta: "Placa base" },
  { valor: "grafica", etiqueta: "Gráfica" },
  { valor: "fuente", etiqueta: "Fuente" },
  { valor: "otro", etiqueta: "Otro" },
] as const;

export type Componente = {
  id: string;
  nombre: string;
  marca: string | null;
  modelo: string | null;
  numero_serie: string | null;
  estado: string;
  fecha_compra: string | null;
  notas: string | null;
  tipo: string;
  ordenador_id: string | null;
  creado_en: string;
};

export type OrdenadorBasico = { id: string; nombre: string };
export const TIPOS_PERIFERICO = [
  { valor: "monitor", etiqueta: "Monitor" },
  { valor: "teclado", etiqueta: "Teclado" },
  { valor: "raton", etiqueta: "Ratón" },
  { valor: "impresora", etiqueta: "Impresora" },
  { valor: "webcam", etiqueta: "Webcam" },
  { valor: "otro", etiqueta: "Otro" },
] as const;

export type Periferico = {
  id: string;
  nombre: string;
  marca: string | null;
  modelo: string | null;
  numero_serie: string | null;
  estado: string;
  fecha_compra: string | null;
  notas: string | null;
  tipo: string;
  ordenador_id: string | null;
  creado_en: string;
};