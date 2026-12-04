import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import api from "../../services/api";

// La instancia `api` ya contiene /api en su baseURL y envía el token de sesión.
const ENDPOINT = "/service-requests/mine";

const estilosEstado = {
  Pendiente: "border-orange-400 text-orange-700 bg-orange-50",
  Aceptado: "border-emerald-500 text-emerald-700 bg-emerald-50",
  "En progreso": "border-blue-400 text-blue-700 bg-blue-50",
  Completado: "border-sky-400 text-sky-700 bg-sky-50",
  Cancelado: "border-red-400 text-red-700 bg-red-50",
  Rechazado: "border-rose-400 text-rose-700 bg-rose-50",
};

const estadosActivos = ["Pendiente", "Aceptado", "En progreso"];
const estadosHistorial = ["Completado", "Cancelado", "Rechazado"];

function obtenerEstado(valor) {
  const estado = String(valor ?? "").trim().toUpperCase();
  const equivalencias = {
    PENDIENTE: "Pendiente",
    PENDING: "Pendiente",
    ACEPTADA: "Aceptado",
    ACEPTADO: "Aceptado",
    ACCEPTED: "Aceptado",
    EN_PROGRESO: "En progreso",
    EN_CURSO: "En progreso",
    IN_PROGRESS: "En progreso",
    COMPLETADA: "Completado",
    COMPLETADO: "Completado",
    COMPLETED: "Completado",
    CANCELADA: "Cancelado",
    CANCELADO: "Cancelado",
    CANCELLED: "Cancelado",
    CANCELED: "Cancelado",
    RECHAZADA: "Rechazado",
    RECHAZADO: "Rechazado",
    REJECTED: "Rechazado",
  };
  return equivalencias[estado] || (estado || "Sin estado");
}

function formatearFecha(valor) {
  if (!valor) return "Sin fecha";
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "Sin fecha";
  return fecha.toLocaleDateString("es-AR");
}

// Admite listas simples y respuestas paginadas habituales. Si el contrato real
// es diferente, muestra un error en vez de inventar solicitudes.
function extraerSolicitudes(datos) {
  if (Array.isArray(datos)) return datos;
  if (!datos || typeof datos !== "object") {
    throw new Error("El servidor devolvió un formato de solicitudes no reconocido.");
  }

  const opciones = [
    datos.content,
    datos.serviceRequests,
    datos.solicitudes,
    datos.requests,
    datos.items,
    datos.results,
    datos.data,
  ];
  const lista = opciones.find(Array.isArray);
  if (lista) return lista;
  if (datos.data && typeof datos.data === "object") {
    return extraerSolicitudes(datos.data);
  }
  throw new Error("El servidor devolvió un formato de solicitudes no reconocido.");
}

function adaptarSolicitud(item, indice) {
  const id = item.id ?? item.serviceRequestId ?? item.solicitudId;
  return {
    id,
    clave: id ?? `sin-id-${indice}`,
    publicado: formatearFecha(
      item.createdAt ?? item.fechaCreacion ?? item.created_at ?? item.fecha
    ),
    estado: obtenerEstado(item.status ?? item.estado),
    titulo: item.title ?? item.titulo ?? "Solicitud sin título",
    descripcion: item.description ?? item.descripcion ?? "Sin descripción",
    ubicacion:
      item.locality ?? item.city ?? item.zone ?? item.zona ??
      item.address ?? item.direccion ?? null,
    direccion: item.address ?? item.direccion ?? null,
    horario: item.preferredSchedule ?? item.schedule ?? item.horario ?? null,
    presupuesto: item.budget ?? item.presupuesto ?? null,
  };
}

function mensajeDeError(err) {
  const mensaje = err?.response?.data?.message;
  if (Array.isArray(mensaje)) return mensaje.join(". ");
  if (typeof mensaje === "string" && mensaje.trim()) return mensaje;
  if (err?.response?.status === 403) {
    return "No tenés permisos para consultar estas solicitudes.";
  }
  return "No se pudieron cargar tus solicitudes. Revisá la conexión e intentá nuevamente.";
}

export default function ClienteHome() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [filtro, setFiltro] = useState("Todas");
  const [seleccionada, setSeleccionada] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      setCargando(true);
      setError("");
      try {
        const respuesta = await api.get(ENDPOINT);
        const registros = extraerSolicitudes(respuesta.data);
        if (activo) setSolicitudes(registros.map(adaptarSolicitud));
      } catch (err) {
        if (activo) {
          setSolicitudes([]);
          setError(mensajeDeError(err));
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    void cargar();
    return () => {
      activo = false;
    };
  }, [recarga]);

  const activas = solicitudes.filter((item) =>
    estadosActivos.includes(item.estado)
  ).length;
  const historial = solicitudes.filter((item) =>
    estadosHistorial.includes(item.estado)
  ).length;

  const solicitudesFiltradas = solicitudes.filter((item) => {
    if (filtro === "Activas") return estadosActivos.includes(item.estado);
    if (filtro === "Historial") return estadosHistorial.includes(item.estado);
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F5F7FD]">
      <Navbar />
      <main className="mx-auto max-w-[1160px] px-5 py-10 sm:px-6">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#011659]">Mis solicitudes</h1>
            <p className="mt-2 text-sm text-slate-600">
              Consultá el estado actualizado de tus solicitudes.
            </p>
          </div>
          <button
            type="button"
            disabled={cargando}
            aria-busy={cargando}
            onClick={() => setRecarga((actual) => actual + 1)}
            className="inline-flex items-center gap-2 rounded-full bg-[#011659] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cargando && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
            )}
            {cargando ? "Actualizando..." : "Actualizar"}
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2" aria-label="Filtrar solicitudes">
          {[
            { label: "Todas", count: solicitudes.length },
            { label: "Activas", count: activas },
            { label: "Historial", count: historial },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={filtro === item.label}
              onClick={() => setFiltro(item.label)}
              className={`rounded-full border border-[#011659] px-4 py-2 text-sm transition ${
                filtro === item.label
                  ? "bg-[#071B68] text-white"
                  : "bg-white text-[#011659] hover:bg-blue-50"
              }`}
            >
              {item.label} ({item.count})
            </button>
          ))}
        </div>

        {cargando && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center gap-3 rounded-2xl bg-white p-8 text-sm text-[#011659] shadow-sm"
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-100 border-t-[#011659]"
            />
            Cargando tus solicitudes...
          </div>
        )}

        {!cargando && error && (
          <div role="alert" className="rounded-2xl bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        )}

        {!cargando && !error && solicitudesFiltradas.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center">
            <p className="text-sm text-slate-600">
              {solicitudes.length === 0
                ? "Todavía no tenés solicitudes registradas."
                : "No hay solicitudes en esta categoría."}
            </p>
          </div>
        )}

        {!cargando && !error && solicitudesFiltradas.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {solicitudesFiltradas.map((solicitud) => (
              <article
                key={solicitud.clave}
                className="flex min-w-0 min-h-[210px] flex-col rounded-2xl bg-white p-5 shadow-sm"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-600">
                    Publicado: {solicitud.publicado}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs ${
                      estilosEstado[solicitud.estado] ||
                      "border-slate-300 bg-slate-50 text-slate-700"
                    }`}
                  >
                    ◉ {solicitud.estado}
                  </span>
                </div>

                <h2 className="break-words text-base font-semibold leading-6 text-[#011659]">
                  {solicitud.titulo}
                </h2>
                <p className="mt-2 line-clamp-4 break-words text-sm leading-6 text-gray-600">
                  {solicitud.descripcion}
                </p>

                <div className="mt-auto">
                  <div className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-xs text-[#536789]">
                    {solicitud.ubicacion && (
                      <span className="break-all">⌖ {solicitud.ubicacion}</span>
                    )}
                    {solicitud.horario && <span>Visita: {solicitud.horario}</span>}
                    {solicitud.presupuesto && (
                      <span>Presupuesto: {solicitud.presupuesto}</span>
                    )}
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSeleccionada(solicitud)}
                      className="rounded-full bg-[#FF6422] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#e9500c]"
                    >
                      Ver detalles
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {seleccionada && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cliente-detalle-titulo"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white px-5 py-6 shadow-2xl sm:px-7"
          >
            <h2 id="cliente-detalle-titulo" className="text-center text-xl font-bold text-[#011659]">
              Detalles de la solicitud
            </h2>
            <div className="mt-5 space-y-3 break-words text-sm leading-6 text-gray-700">
              <h3 className="text-base font-semibold text-[#011659]">
                {seleccionada.titulo}
              </h3>
              <p className="whitespace-pre-wrap">{seleccionada.descripcion}</p>
              <p><strong>Estado:</strong> {seleccionada.estado}</p>
              {seleccionada.id != null && (
                <p className="break-all"><strong>ID:</strong> {seleccionada.id}</p>
              )}
              {seleccionada.ubicacion && (
                <p><strong>Ubicación:</strong> {seleccionada.ubicacion}</p>
              )}
              {seleccionada.direccion && seleccionada.direccion !== seleccionada.ubicacion && (
                <p><strong>Dirección:</strong> {seleccionada.direccion}</p>
              )}
              {seleccionada.horario && (
                <p><strong>Horario:</strong> {seleccionada.horario}</p>
              )}
              {seleccionada.presupuesto && (
                <p><strong>Presupuesto:</strong> {seleccionada.presupuesto}</p>
              )}
              <p><strong>Publicado:</strong> {seleccionada.publicado}</p>
            </div>
            <button
              type="button"
              onClick={() => setSeleccionada(null)}
              className="mt-6 w-full rounded-full bg-[#071B68] px-4 py-3 text-sm font-semibold text-white hover:bg-blue-900"
            >
              Cerrar
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
