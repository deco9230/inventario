import FormularioOrdenador from "@/components/FormularioOrdenador";
import { crearOrdenador } from "../actions";

export default function NuevoOrdenadorPage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-bold">Nuevo ordenador</h1>
      <FormularioOrdenador accion={crearOrdenador} textoBoton="Guardar" />
    </section>
  );
}