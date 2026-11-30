# UrbanFix — Plataforma de gestión de servicios para el hogar

**Frontend web · React + Vite · Proyecto colaborativo S2615**

UrbanFix es una aplicación web orientada a conectar a personas que necesitan realizar reparaciones o tareas de mantenimiento con profesionales de distintos oficios. La plataforma organiza el proceso de solicitud, consulta y gestión de trabajos mediante interfaces diferenciadas para **clientes**, **técnicos** y **administradores**.

> **Alcance de este repositorio:** aplicación **frontend**. La autenticación, la persistencia y las operaciones de negocio se realizan a través de una API REST externa.

## Funcionalidades

| Perfil | Funcionalidades del frontend |
| --- | --- |
| **Cliente** | Acceso a su panel; creación de solicitudes de servicio con datos del trabajo y dirección; consulta de solicitudes. |
| **Técnico** | Visualización de solicitudes disponibles; filtros; detalle de cada solicitud; aceptación de trabajos y acceso a la vista de trabajos. |
| **Administrador** | Panel de gestión; consulta de usuarios y solicitudes; operaciones administrativas conectadas al backend. |

### Autenticación y permisos

- Inicio de sesión mediante la API de autenticación.
- Gestión de sesión con token JWT y contexto de React.
- Rutas protegidas según el rol autenticado.
- Manejo de respuestas no autorizadas desde el cliente HTTP.
- **Registro de clientes y técnicos:** integrado a `develop` mediante el [PR #14](https://github.com/urbanfix-project/urbanfix-frontend/pull/14). El formulario y su publicación en la Preview fueron comprobados visualmente; la prueba funcional de creación de cuentas contra el backend sigue sujeta a validación de QA.

> Las restricciones de navegación del frontend mejoran la experiencia de usuario, pero la autorización de operaciones debe ser aplicada también por el backend.

## Tecnologías

- **React** — interfaces basadas en componentes y estado.
- **Vite** — entorno de desarrollo y compilación.
- **JavaScript (JSX)** — lógica de interfaz.
- **Tailwind CSS** — estilos y diseño responsive.
- **React Router** — navegación y rutas protegidas.
- **Axios** — comunicación con la API REST.
- **Context API** — estado de autenticación compartido.
- **ESLint** — análisis estático del código.
- **Vercel** — despliegues frontend de prueba.

## Estructura principal

```text
src/
├── components/
│   ├── Navbar.jsx
│   └── ProtectedRoute.jsx
├── context/
│   └── ...
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── cliente/
│   │   ├── ClienteHome.jsx
│   │   └── NuevaSolicitud.jsx
│   ├── tecnico/
│   │   ├── TecnicoHome.jsx
│   │   └── TecnicoWork.jsx
│   └── admin/
│       ├── AdminHome.jsx
│       └── AdminUsers.jsx
├── services/
│   ├── api.js
│   ├── authService.js
│   └── serviceRequestService.js
└── App.jsx
```

*La estructura muestra los módulos principales y puede variar a medida que avanza el proyecto.*

## Requisitos

- Node.js y npm compatibles con la versión de Vite definida en `package.json`.
- Acceso al backend de UrbanFix para probar funcionalidades que requieren datos.

## Instalación local

**1. Clonar el repositorio oficial**

```bash
git clone https://github.com/urbanfix-project/urbanfix-frontend.git
cd urbanfix-frontend
```

**2. Elegir la rama de integración**

```bash
git switch develop
```

**3. Instalar dependencias**

```bash
npm install
```

**4. Configurar variables de entorno**

Crear un archivo `.env` en la raíz del frontend:

```dotenv
VITE_API_URL=https://urbanfix-backend-7k4q.onrender.com/api
```

La variable contiene la **URL base** de la API. No añadir tokens JWT, contraseñas ni claves privadas al repositorio. Los valores `VITE_` se incorporan al código frontend durante la compilación.

**5. Iniciar el servidor de desarrollo**

```bash
npm run dev
```

Abrir la dirección local que indique Vite (habitualmente `http://localhost:5173`).

## Comandos útiles

| Comando | Propósito |
| --- | --- |
| `npm run dev` | Iniciar el servidor de desarrollo. |
| `npm run lint` | Ejecutar ESLint. |
| `npm run build` | Generar la compilación de producción en `dist/`. |
| `npm run preview` | Previsualizar el build local, si el script está disponible en `package.json`. |

## Rutas principales

| Ruta | Acceso | Descripción |
| --- | --- | --- |
| `/login` | Público | Inicio de sesión. |
| `/register` | Público | Formulario de registro de Cliente y Técnico. |
| `/cliente` | Cliente | Panel principal del cliente. |
| `/cliente/nueva-solicitud` | Cliente | Creación de solicitudes. |
| `/tecnico` | Técnico | Solicitudes disponibles. |
| `/tecnico/trabajos` | Técnico | Vista de trabajos del técnico. |
| `/admin` | Administrador | Panel de administración. |
| `/admin/usuarios` | Administrador | Gestión y consulta de usuarios. |

## Integración con el backend

El frontend utiliza `src/services/api.js` como cliente HTTP de Axios, con `VITE_API_URL` como dirección base. Entre las operaciones documentadas o utilizadas en el proyecto se encuentran:

| Método | Ruta relativa | Uso |
| --- | --- | --- |
| `POST` | `/auth/login` | Inicio de sesión. |
| `POST` | `/auth/register` | Registro de clientes y técnicos. |
| `POST` | `/service-requests` | Creación de solicitudes. |
| `GET` | `/service-requests/available` | Consulta de solicitudes disponibles. |

**Documentación de la API:** [Swagger — UrbanFix Backend](https://urbanfix-backend-7k4q.onrender.com/api-docs/)

Para el contrato exacto de respuestas, reglas de validación y otros endpoints, consultar Swagger y el código vigente de los servicios. No debe asumirse que todos los endpoints expuestos por el backend tienen una pantalla implementada.

## Calidad y estado de validación

- Las integraciones del frontend de Cliente, Técnico y Administración fueron incorporadas a `develop` para el cierre de las semanas 5 y 6.
- **URBAN-76 (dirección de solicitud):** corrección integrada y validada en el re-test de QA.
- **URBAN-70 (Técnico)** y **URBAN-71 (Administración):** integraciones realizadas; el resultado completo de las pruebas funcionales debe consultarse en Jira/QA.
- **PR #14 (Registro):** integrado a `develop`. ESLint y Build aprobados localmente, despliegue Preview actualizado y visualización del formulario comprobada. **Pendiente:** confirmación de la prueba funcional de creación de cuenta contra el backend por QA.

Una compilación correcta no equivale a una prueba integral de los flujos. Antes de una presentación o liberación se recomienda validar, como mínimo, autenticación, permisos por rol, creación de solicitudes, acciones del técnico y operaciones de administración con datos de prueba autorizados.

## Despliegue y demostración

El frontend se despliega mediante **Vercel**. Para las pruebas del equipo se preparó una Preview desde un commit integrado de `develop`.

> **Acceso a la demo:** solicitar al equipo el enlace compartible y vigente de Vercel. No se publica aquí el token de acceso temporal (`_vercel_share`) ni se presenta como demo final un despliegue antiguo de `main`.

Para compartir una Preview, comprobar el estado **Ready**, la rama y el commit desplegados, el acceso desde una ventana privada y los recorridos funcionales que se van a demostrar.

## Trabajo en equipo

El proyecto se desarrolló de forma colaborativa, con seguimiento de tareas en **Jira**, revisión de cambios mediante **Pull Requests** y validaciones de **QA** y **UX/UI**.

**Repositorio oficial:** https://github.com/urbanfix-project/urbanfix-frontend

**Contribuciones de frontend documentadas:** implementación y mejoras de pantallas de Cliente, Técnico y Administración; integración con API; resolución de conflictos entre ramas; corrección de la dirección de solicitudes y propuesta del formulario de registro.

## Estado del proyecto

**Frontend integrado para revisión y demostración.** La aceptación definitiva de cada flujo depende de sus resultados de QA. El formulario de Registro está integrado y visible en la Preview; la validación integral de sus operaciones sigue pendiente de confirmación por QA.

---

*UrbanFix S2615 — Documentación del frontend. Actualizar este README cuando cambien los endpoints, las rutas o el estado de integración de funcionalidades.*
