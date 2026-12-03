import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

const oficios = [
  "Plomería",
  "Electricidad",
  "Gasista",
  "Cerrajería",
  "Carpintería",
  "Pintura",
  "Aire acondicionado",
  "No sé / puede ser más de un oficio",
];

// Se mantienen los códigos actuales hasta validar el contrato del backend.
const profesiones = {
  Plomería: "PLOMERO",
  Electricidad: "ELECTRICISTA",
  Gasista: "GASISTA",
  Cerrajería: "CERRAJERO",
  Carpintería: "CARPINTERO",
  Pintura: "PINTOR",
  "Aire acondicionado": "TECNICO_AIRE_ACONDICIONADO",
};

const horarios = [
  { label: "Mañana (9 a 13 hs)", value: "Mañana (09:00 a 13:00 hs)" },
  { label: "Tarde (13 a 18 hs)", value: "Tarde (15:00 a 18:00 hs)" },
  { label: "Noche (18 a 21 hs)", value: "Noche (18:00 a 21:00 hs)" },
  { label: "Fin de semana", value: "Fin de semana" },
];

const pasos = ["Oficio", "Problema", "Ubicación", "Horario"];

const claseCampo = (invalido) =>
  `mt-2 w-full rounded-lg border bg-white px-3 py-3 text-base text-slate-800 outline-none transition focus:ring-2 ${
    invalido
      ? "border-red-500 focus:border-red-600 focus:ring-red-100"
      : "border-[#9AA9C2] focus:border-[#071B68] focus:ring-blue-100"
  }`;

function mensajeDelBackend(err) {
  const mensaje = err.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(" ");
  return typeof mensaje === "string" && mensaje.trim()
    ? mensaje
    : "No se pudo publicar la solicitud. Revisá tu conexión e intentá nuevamente.";
}

export default function NuevaSolicitud() {
  const navigate = useNavigate();
  const urlsFotos = useRef(new Set());

  const [paso, setPaso] = useState(1);
  const [oficio, setOficio] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [fotos, setFotos] = useState([]);
  const [zona, setZona] = useState("");
  const [direccion, setDireccion] = useState("");
  const [horario, setHorario] = useState(horarios[0].value);
  const [publicada, setPublicada] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [errores, setErrores] = useState({});

  // Liberar vistas previas de fotos al salir de esta pantalla.
  useEffect(() => {
    const urls = urlsFotos.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const seleccionarFotos = (event) => {
    const seleccionadas = Array.from(event.target.files || []);
    const disponibles = Math.max(0, 3 - fotos.length);
    const nuevas = seleccionadas.slice(0, disponibles).map((archivo) => {
      const url = URL.createObjectURL(archivo);
      urlsFotos.current.add(url);
      return { archivo, url };
    });

    setFotos((actuales) => [...actuales, ...nuevas].slice(0, 3));
    event.target.value = "";
  };

  const quitarFoto = (index) => {
    const eliminada = fotos[index];
    if (!eliminada) return;
    URL.revokeObjectURL(eliminada.url);
    urlsFotos.current.delete(eliminada.url);
    setFotos((actuales) => actuales.filter((foto) => foto.url !== eliminada.url));
  };

  const validarPaso = (numero) => {
    const nuevosErrores = {};

    if (numero === 1 && !oficio) {
      nuevosErrores.oficio = "Seleccioná un oficio para continuar.";
    }

    if (numero === 2 && !descripcion.trim()) {
      nuevosErrores.descripcion = "Describí el problema para continuar.";
    }

    if (numero === 3) {
      if (!zona.trim()) {
        nuevosErrores.zona = "Ingresá la localidad o zona.";
      }

      const direccionLimpia = direccion.trim();
      if (!direccionLimpia) {
        nuevosErrores.direccion = "Ingresá la dirección exacta.";
      } else if (direccionLimpia.length > 200) {
        nuevosErrores.direccion = "La dirección no puede superar los 200 caracteres.";
      }
    }

    return nuevosErrores;
  };

  const siguiente = (event) => {
    event.preventDefault();
    const erroresPaso = validarPaso(paso);
    setErrores(erroresPaso);
    setError("");
    if (Object.keys(erroresPaso).length > 0) return;
    setPaso((actual) => Math.min(actual + 1, 4));
  };

  const anterior = () => {
    setError("");
    setErrores({});
    setPaso((actual) => Math.max(actual - 1, 1));
  };

  const publicar = async (event) => {
    event.preventDefault();
    if (guardando) return;

    // Revisar también los pasos anteriores antes de enviar datos al backend.
    for (const numero of [1, 2, 3]) {
      const erroresPaso = validarPaso(numero);
      if (Object.keys(erroresPaso).length > 0) {
        setPaso(numero);
        setErrores(erroresPaso);
        setError("");
        return;
      }
    }

    setErrores({});
    setError("");
    setGuardando(true);

    try {
      // Mantener el mismo payload que ya utiliza el proyecto.
      const solicitud = {
        title: `Solicitud de ${oficio}`,
        description: descripcion.trim(),
        address: direccion.trim(),
      };

      // Si el cliente no conoce el oficio, no enviamos requiredProfession.
      if (profesiones[oficio]) {
        solicitud.requiredProfession = profesiones[oficio];
      }

      await api.post("/service-requests", solicitud);
      setPublicada(true);
    } catch (err) {
      setError(mensajeDelBackend(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FE]">
      <Navbar />

      <main className="mx-auto max-w-[760px] px-4 pb-16 pt-10 sm:px-5 sm:pt-14">
        <h1 className="text-center text-xl font-bold text-[#011659]">
          Nueva solicitud
        </h1>

        <ol
          aria-label="Progreso de la solicitud"
          className="mx-auto mt-6 grid max-w-[500px] grid-cols-4 gap-2"
        >
          {pasos.map((nombre, index) => {
            const numero = index + 1;
            const activo = paso >= numero;

            return (
              <li key={nombre} className="flex min-w-0 flex-col items-center gap-1 text-center">
                <span
                  aria-current={paso === numero ? "step" : undefined}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                    activo
                      ? "border-[#071B68] bg-[#071B68] text-white"
                      : "border-slate-400 bg-white text-slate-600"
                  }`}
                >
                  {numero}
                </span>
                <span
                  className={`text-[11px] sm:text-xs ${
                    paso === numero ? "font-semibold text-[#011659]" : "text-slate-600"
                  }`}
                >
                  {nombre}
                </span>
              </li>
            );
          })}
        </ol>

        <form
          noValidate
          onSubmit={paso === 4 ? publicar : siguiente}
          className="mx-auto mt-8 w-full max-w-[500px] rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgba(15,35,80,0.06)] sm:p-7"
        >
          {/* PASO 1: OFICIO */}
          {paso === 1 && (
            <section aria-labelledby="titulo-oficio">
              <h2 id="titulo-oficio" className="text-base font-bold text-slate-800">
                ¿Qué tipo de trabajo necesitás?
              </h2>

              <label htmlFor="oficio" className="mt-5 block text-sm font-medium text-slate-800">
                Oficio
              </label>
              <select
                id="oficio"
                value={oficio}
                required
                aria-invalid={Boolean(errores.oficio)}
                aria-describedby={errores.oficio ? "error-oficio" : "ayuda-oficio"}
                onChange={(event) => {
                  setOficio(event.target.value);
                  setErrores((actuales) => ({ ...actuales, oficio: "" }));
                }}
                className={claseCampo(errores.oficio)}
              >
                <option value="">Seleccioná un oficio</option>
                {oficios.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              {errores.oficio && (
                <p id="error-oficio" className="mt-2 text-sm text-red-700">
                  {errores.oficio}
                </p>
              )}
              <p id="ayuda-oficio" className="mt-4 text-xs leading-5 text-slate-600">
                Si no estás seguro, elegí la última opción de la lista.
              </p>
            </section>
          )}

          {/* PASO 2: PROBLEMA */}
          {paso === 2 && (
            <section aria-labelledby="titulo-problema">
              <h2 id="titulo-problema" className="text-base font-bold text-slate-800">
                Contanos qué pasó
              </h2>

              <label htmlFor="descripcion" className="mt-5 block text-sm font-medium text-slate-800">
                Descripción del problema
              </label>
              <textarea
                id="descripcion"
                value={descripcion}
                required
                rows={4}
                placeholder="Describí el problema..."
                aria-invalid={Boolean(errores.descripcion)}
                aria-describedby={errores.descripcion ? "error-descripcion" : undefined}
                onChange={(event) => {
                  setDescripcion(event.target.value);
                  setErrores((actuales) => ({ ...actuales, descripcion: "" }));
                }}
                className={`${claseCampo(errores.descripcion)} resize-y`}
              />
              {errores.descripcion && (
                <p id="error-descripcion" className="mt-2 text-sm text-red-700">
                  {errores.descripcion}
                </p>
              )}

              <p className="mt-5 block text-sm font-medium text-slate-800">
                Fotos (opcional)
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {fotos.map((foto, index) => (
                  <div key={foto.url} className="relative">
                    <img
                      src={foto.url}
                      alt={`Vista previa de ${foto.archivo.name}`}
                      className="h-20 w-20 rounded-lg border object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => quitarFoto(index)}
                      aria-label={`Quitar foto ${index + 1}`}
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-base font-bold text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}

                {fotos.length < 3 && (
                  <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#9AA9C2] text-3xl text-[#526789] hover:bg-slate-50">
                    <span aria-hidden="true">+</span>
                    <span className="sr-only">Agregar fotos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={seleccionarFotos}
                      aria-label="Agregar fotos"
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                Podés seleccionar hasta 3 fotos. Por ahora solo se muestran en pantalla;
                el endpoint documentado no incluye su carga.
              </p>
            </section>
          )}

          {/* PASO 3: UBICACIÓN */}
          {paso === 3 && (
            <section aria-labelledby="titulo-ubicacion">
              <h2 id="titulo-ubicacion" className="text-base font-bold text-slate-800">
                ¿Dónde es el trabajo?
              </h2>

              <label htmlFor="zona" className="mt-5 block text-sm font-medium text-slate-800">
                Localidad / Zona
              </label>
              <input
                id="zona"
                value={zona}
                required
                placeholder="Ej.: Centro, Quito"
                aria-invalid={Boolean(errores.zona)}
                aria-describedby={errores.zona ? "error-zona" : undefined}
                onChange={(event) => {
                  setZona(event.target.value);
                  setErrores((actuales) => ({ ...actuales, zona: "" }));
                }}
                className={claseCampo(errores.zona)}
              />
              {errores.zona && (
                <p id="error-zona" className="mt-2 text-sm text-red-700">{errores.zona}</p>
              )}

              <label htmlFor="direccion" className="mt-5 block text-sm font-medium text-slate-800">
                Dirección exacta
              </label>
              <input
                id="direccion"
                value={direccion}
                required
                placeholder="Calle y número"
                aria-invalid={Boolean(errores.direccion)}
                aria-describedby={errores.direccion ? "error-direccion" : "ayuda-direccion"}
                onChange={(event) => {
                  setDireccion(event.target.value);
                  setErrores((actuales) => ({ ...actuales, direccion: "" }));
                }}
                className={claseCampo(errores.direccion)}
              />
              {errores.direccion && (
                <p id="error-direccion" className="mt-2 text-sm text-red-700">
                  {errores.direccion}
                </p>
              )}
              <p id="ayuda-direccion" className="mt-4 text-xs leading-5 text-slate-600">
                La dirección se envía al servidor para gestionar la solicitud.
              </p>
            </section>
          )}

          {/* PASO 4: HORARIO Y RESUMEN */}
          {paso === 4 && (
            <section aria-labelledby="titulo-horario">
              <h2 id="titulo-horario" className="text-base font-bold text-slate-800">
                ¿Cuándo te viene bien?
              </h2>
              <p className="mt-4 text-sm text-slate-700">
                Seleccioná la franja horaria para la visita
              </p>

              <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Franja horaria preferida">
                {horarios.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setHorario(item.value)}
                    aria-pressed={horario === item.value}
                    className={`rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                      horario === item.value
                        ? "border-[#071B68] bg-[#071B68] text-white"
                        : "border-[#9AA9C2] text-[#536B9A] hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-[#9AA9C2] bg-[#F7F8FC] p-4 text-sm leading-6 text-slate-700">
                <p className="font-semibold text-[#011659]">Resumen de tu solicitud</p>
                <ul className="mt-2 list-disc space-y-1 break-words pl-5">
                  <li>Servicio: {oficio}</li>
                  <li>Descripción: {descripcion}</li>
                  <li>Zona: {zona}</li>
                  <li>Dirección: {direccion}</li>
                  <li>Visita: {horario}</li>
                  <li>Fotos adjuntas: {fotos.length}</li>
                  <li>Presupuesto: A convenir en la visita</li>
                </ul>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-600">
                En esta versión, la zona, la franja horaria y las fotos se muestran
                como referencia, pero no se envían al backend. Sí se envían el
                título, la descripción, la dirección y, cuando corresponde, el oficio.
              </p>
            </section>
          )}

          {error && (
            <p role="alert" className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* BOTONES */}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            {paso > 1 && (
              <button
                type="button"
                onClick={anterior}
                disabled={guardando}
                className="rounded-full border border-[#071B68] px-5 py-3 text-sm font-semibold text-[#071B68] hover:bg-slate-50 disabled:opacity-60"
              >
                Atrás
              </button>
            )}

            {paso < 4 ? (
              <button
                type="submit"
                className="rounded-full bg-[#FF6422] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e9500c]"
              >
                Siguiente
              </button>
            ) : (
              <button
                type="submit"
                disabled={guardando}
                aria-busy={guardando}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6422] px-5 py-3 text-sm font-semibold text-white hover:bg-[#e9500c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {guardando && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  />
                )}
                {guardando ? "Publicando..." : "Confirmar y publicar"}
              </button>
            )}
          </div>
        </form>
      </main>

      {/* MODAL DE ÉXITO */}
      {publicada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-exito"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[380px] overflow-y-auto rounded-2xl bg-white px-5 py-7 text-center shadow-xl"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[4px] border-[#10B969] text-3xl font-bold text-[#10B969]">
              ✓
            </div>
            <h2 id="titulo-exito" className="mt-5 text-lg font-bold text-slate-800">
              ¡Solicitud publicada con éxito!
            </h2>
            <p className="mx-auto mt-3 max-w-[310px] text-sm leading-6 text-slate-600">
              El servidor confirmó la creación de tu solicitud. La pantalla
              «Mis solicitudes» todavía muestra datos de demostración,
              por lo que es posible que no veas este pedido allí.
            </p>
            <button
              type="button"
              onClick={() => navigate("/cliente")}
              className="mt-5 w-full rounded-full bg-[#071B68] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0b267e]"
            >
              Ir a Mis Solicitudes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
