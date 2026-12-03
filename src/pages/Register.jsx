import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const estadoInicial = {
  name: "",
  email: "",
  password: "",
  confirmarPassword: "",
  role: "CLIENTE",
};

function validarFormulario(formulario) {
  const errores = {};

  if (!formulario.name.trim()) {
    errores.name = "Ingresá tu nombre completo.";
  }

  const email = formulario.email.trim();
  if (!email) {
    errores.email = "Ingresá tu correo electrónico.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errores.email = "Ingresá un correo electrónico válido.";
  }

  if (!formulario.password) {
    errores.password = "Ingresá una contraseña.";
  }

  if (!formulario.confirmarPassword) {
    errores.confirmarPassword = "Confirmá tu contraseña.";
  } else if (formulario.password !== formulario.confirmarPassword) {
    errores.confirmarPassword = "Las contraseñas no coinciden.";
  }

  return errores;
}

export default function Register() {
  const [formulario, setFormulario] = useState(estadoInicial);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [errorEmailServidor, setErrorEmailServidor] = useState("");
  const [tocados, setTocados] = useState({});
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [registrado, setRegistrado] = useState(false);

  const erroresCampos = validarFormulario(formulario);
  const errorVisible = (campo) =>
    Boolean((tocados[campo] || intentoEnvio) && erroresCampos[campo]);

  const actualizar = (event) => {
    const { name, value } = event.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
    setError("");
    if (name === "email") setErrorEmailServidor("");
  };

  const marcarTocado = (event) => {
    const { name } = event.target;
    setTocados((actual) => ({ ...actual, [name]: true }));
  };

  const registrar = async (event) => {
    event.preventDefault();
    if (cargando) return;

    setIntentoEnvio(true);
    setError("");
    setErrorEmailServidor("");

    if (Object.keys(erroresCampos).length > 0) return;

    setCargando(true);
    try {
      const datos = {
        name: formulario.name.trim(),
        email: formulario.email.trim().toLowerCase(),
        password: formulario.password,
        role: formulario.role,
      };

      await api.post("/auth/register", datos);
      setRegistrado(true);
      setFormulario(estadoInicial);
    } catch (err) {
      const respuesta = err.response?.data;
      const detalles = Array.isArray(respuesta?.errors)
        ? respuesta.errors.map((detalle) => detalle.message).filter(Boolean)
        : [];

      if (err.response?.status === 409) {
        setErrorEmailServidor("Ese correo electrónico ya está registrado.");
      } else if (detalles.length > 0) {
        setError(detalles.join(" "));
      } else {
        setError(
          typeof respuesta?.message === "string"
            ? respuesta.message
            : "No se pudo completar el registro. Revisá tu conexión e intentá nuevamente."
        );
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F8FE] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <h1 className="text-center text-2xl font-bold text-[#011659]">
          Urban<span className="text-[#FF5F15]">Fix</span>
        </h1>
        <h2 className="mt-3 text-center text-xl font-semibold text-[#011659]">
          Crear una cuenta
        </h2>

        {registrado ? (
          <div className="mt-6 text-center" role="status">
            <p className="rounded-lg bg-green-50 p-4 text-green-800">
              ¡Registro realizado correctamente! Ya podés iniciar sesión.
            </p>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-[#011659] px-5 py-3 font-semibold text-white hover:bg-blue-900"
            >
              Ir a iniciar sesión
            </Link>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={registrar} noValidate>
            <label className="block text-sm font-medium text-[#011659]">
              Nombre completo
              <input
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={formulario.name}
                onChange={actualizar}
                onBlur={marcarTocado}
                aria-invalid={errorVisible("name")}
                aria-describedby={errorVisible("name") ? "registro-error-nombre" : undefined}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#011659] focus:outline-none"
              />
              {errorVisible("name") && (
                <span id="registro-error-nombre" className="mt-1 block text-xs font-normal text-red-700">
                  {erroresCampos.name}
                </span>
              )}
            </label>

            <label className="block text-sm font-medium text-[#011659]">
              Correo electrónico
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formulario.email}
                onChange={actualizar}
                onBlur={marcarTocado}
                aria-invalid={errorVisible("email") || Boolean(errorEmailServidor)}
                aria-describedby={errorVisible("email") || errorEmailServidor ? "registro-error-email" : undefined}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#011659] focus:outline-none"
              />
              {(errorVisible("email") || errorEmailServidor) && (
                <span id="registro-error-email" className="mt-1 block text-xs font-normal text-red-700">
                  {errorVisible("email") ? erroresCampos.email : errorEmailServidor}
                </span>
              )}
            </label>

            <label className="block text-sm font-medium text-[#011659]">
              Quiero registrarme como
              <select
                name="role"
                value={formulario.role}
                onChange={actualizar}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-[#011659] focus:outline-none"
              >
                <option value="CLIENTE">Cliente</option>
                <option value="TECNICO">Técnico</option>
              </select>
            </label>

            <label className="block text-sm font-medium text-[#011659]">
              Contraseña
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                required
                value={formulario.password}
                onChange={actualizar}
                onBlur={marcarTocado}
                aria-invalid={errorVisible("password")}
                aria-describedby={errorVisible("password") ? "registro-error-password" : undefined}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#011659] focus:outline-none"
              />
              {errorVisible("password") && (
                <span id="registro-error-password" className="mt-1 block text-xs font-normal text-red-700">
                  {erroresCampos.password}
                </span>
              )}
            </label>

            <label className="block text-sm font-medium text-[#011659]">
              Confirmar contraseña
              <input
                name="confirmarPassword"
                type="password"
                autoComplete="new-password"
                required
                value={formulario.confirmarPassword}
                onChange={actualizar}
                onBlur={marcarTocado}
                aria-invalid={errorVisible("confirmarPassword")}
                aria-describedby={errorVisible("confirmarPassword") ? "registro-error-confirmacion" : undefined}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-[#011659] focus:outline-none"
              />
              {errorVisible("confirmarPassword") && (
                <span id="registro-error-confirmacion" className="mt-1 block text-xs font-normal text-red-700">
                  {erroresCampos.confirmarPassword}
                </span>
              )}
            </label>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              aria-busy={cargando}
              className="w-full rounded-lg bg-[#FF5F15] px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cargando ? "Registrando..." : "Crear cuenta"}
            </button>

            <p className="text-center text-sm text-gray-600">
              ¿Ya tenés cuenta?{" "}
              <Link to="/login" className="font-semibold text-[#011659] underline">
                Iniciar sesión
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
