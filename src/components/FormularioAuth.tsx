"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  modo: "login" | "registro";
};

function traducirError(mensaje: string) {
  if (mensaje.includes("Invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (mensaje.includes("User already registered")) {
    return "Ya existe una cuenta con ese correo.";
  }
  if (mensaje.includes("Password should be at least")) {
    return "La contraseña debe tener al menos 6 caracteres.";
  }
  if (mensaje.includes("Email not confirmed")) {
  return "Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.";
  }
  return mensaje;
}

export default function FormularioAuth({ modo }: Props) {
  const router = useRouter();
  const esLogin = modo === "login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function manejarEnvio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setAviso(null);
    setCargando(true);

    const supabase = createClient();

    const { data, error } = esLogin
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    setCargando(false);

    if (error) {
      setError(traducirError(error.message));
      return;
    }

    // Si la confirmación de correo está activada, no hay sesión todavía
    if (!esLogin && !data.session) {
      setAviso("Cuenta creada. Revisa tu correo para confirmarla.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <h1 className="text-2xl font-bold">
        {esLogin ? "Iniciar sesión" : "Crear cuenta"}
      </h1>

      <form onSubmit={manejarEnvio} className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            autoComplete={esLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}
        {aviso && (
          <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{aviso}</p>
        )}

        <button
          type="submit"
          disabled={cargando}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {cargando ? "Un momento..." : esLogin ? "Entrar" : "Registrarme"}
        </button>
      </form>

      <p className="mt-6 text-sm text-slate-600">
        {esLogin ? "¿No tienes cuenta? " : "¿Ya tienes cuenta? "}
        <Link
          href={esLogin ? "/registro" : "/login"}
          className="font-medium text-slate-900 underline"
        >
          {esLogin ? "Regístrate" : "Inicia sesión"}
        </Link>
      </p>
    </main>
  );
}