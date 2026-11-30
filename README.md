# Festholic · Proyecto Final

Aplicación web académica para consultar eventos y gestionar entradas. Integré una interfaz Angular con una API REST Spring Boot y persistencia MySQL.

## Demo publicada

- **Frontend (Azure Static Web Apps):** https://calm-grass-061c7661e.3.azurestaticapps.net
- **Repositorio:** https://github.com/Keenstylee/festholic-apf3

> **Estado del despliegue: parcial.** El frontend está publicado y responde. La API en Azure App Service se desplegó por workflow, pero su URL aún no está validada públicamente, por lo que el flujo completo (login, compra, mis entradas) se demuestra en ejecución local. Ver la sección [Despliegue](#despliegue).

## Entrega

- `01_Informe_Final.pdf`: informe con las 14 secciones de la estructura PROY.
- `02_Backend_SpringBoot/`: código fuente de Spring Boot.
- `03_Frontend_Angular/`: código fuente Angular y estilos SASS.
- `04_Base_de_Datos/`: scripts SQL de creación, verificación, datos iniciales y habilitación de ADMIN.
- `05_Pruebas_API/`: colección Postman e instrucciones.
- `06_Documentacion/`: versiones editables del informe y documentación complementaria.
- `06_Evidencias/`: capturas, logs y resultados registrados.
- `compose.yaml`: opción para levantar MySQL en un contenedor local.

## Tecnologías y requisitos

Java 17, Spring Boot 3.4.5, Angular 21, Maven 3.9+, Node.js/npm y MySQL 8. Puertos locales: MySQL 3306, Spring Boot 8080 y Angular 4200. El archivo `03_Frontend_Angular/proxy.conf.json` reenvía `/api` a `localhost:8080` durante el desarrollo.

## Configurar la base de datos

Con MySQL Workbench ejecuta `04_Base_de_Datos/01_crear_bd.sql`. Inicia el backend para que Hibernate cree o ajuste las tablas; luego ejecuta `04_Base_de_Datos/04_datos_iniciales.sql`. El aforo de los eventos de ejemplo se asignó para la demostración académica, no representa un aforo oficial.

Para habilitar ADMIN, registra una cuenta desde la web y ejecuta `04_Base_de_Datos/03_habilitar_admin.sql`, reemplazando el correo de ejemplo por el correo de esa cuenta.

## Iniciar el backend en PowerShell

En una terminal dentro de `02_Backend_SpringBoot`, define las variables en líneas separadas. Sustituye la contraseña por la que usas en tu MySQL y genera un secreto JWT local, largo y privado:

```powershell
$env:DB_USER="root"
$env:DB_PASS="TU_CONTRASEÑA_DE_MYSQL"
$env:JWT_SECRET="un_secreto_local_largo_y_privado"
mvn spring-boot:run
```

Mantén abierta esa ventana. En una segunda terminal, dentro de `03_Frontend_Angular`, ejecuta:

```powershell
npm ci
npm start
```

Abre `http://localhost:4200`. Para generar la compilación de producción ejecuta `npm run build`.

## Usuarios de prueba

Para la evaluación se usan dos cuentas creadas localmente (las credenciales se entregan por separado, no se versionan):

- **CLIENTE:** se registra desde la web (`/registro`).
- **ADMIN:** una cuenta registrada y habilitada con `04_Base_de_Datos/03_habilitar_admin.sql`.

## Pruebas de la API

Importa `05_Pruebas_API/Festholic_Proyecto_Final.postman_collection.json`. Configura en Postman localmente `baseUrl`, el correo/contraseña de un CLIENTE de prueba y el correo/contraseña del ADMIN habilitado. Usa una fecha futura al crear el evento de prueba y ejecuta las solicitudes en orden. La colección no contiene contraseñas utilizables; no compartas exportaciones que incluyan credenciales o JWT.

`06_Evidencias/RESULTADOS.md` conserva resultados de las ejecuciones registradas el 16 de noviembre de 2026: 42 pruebas de backend, 25 comprobaciones de integración MySQL, 10 comprobaciones HTTP de imágenes, 32 comprobaciones de interfaz y compilación Angular aprobada. Esos son resultados históricos, no una nueva ejecución al preparar el informe final. No se realizaron pruebas de carga.

## Endpoints principales

| Método y ruta | Propósito | Acceso |
|---|---|---|
| `POST /api/auth/registro` | Registrar CLIENTE | Público |
| `POST /api/auth/login` | Iniciar sesión y recibir JWT | Público |
| `GET /api/auth/me` | Consultar identidad actual | JWT |
| `GET /api/eventos`, `GET /api/eventos/{id}` | Catálogo y detalle | Público |
| `GET /api/eventos/buscar?fecha=AAAA-MM-DD` | Filtrar por fecha | Público |
| `POST /api/eventos`, `PUT /api/eventos/{id}`, `DELETE /api/eventos/{id}` | Administrar eventos | ADMIN |
| `POST /api/entradas` | Registrar compra académica | JWT; solo la propia cuenta |
| `GET /api/entradas/mis` | Consultar entradas propias | JWT |
| `GET /api/entradas` | Consultar todas las entradas | ADMIN |

La compra registra entradas de demostración; el sistema no procesa pagos reales.

## Despliegue

Estado revisado el 30 de noviembre de 2026:

| Componente | Servicio | Estado |
|---|---|---|
| Frontend | Azure Static Web Apps | Publicado; responde HTTP 200. Workflow de GitHub Actions correcto. |
| API Spring Boot | Azure App Service | Workflow de build y deploy correcto; el hostname configurado no resolvió DNS en la revisión. API pública pendiente de validar. |
| MySQL | Local (`localhost:3306`) | Persistencia comprobada en local. Sin evidencia de conexión desde Azure a una base remota. |

Que los workflows terminen bien confirma la compilación y publicación, pero no sustituye una prueba de respuesta de la API ni de conexión a MySQL en el entorno publicado. Por eso el despliegue se reporta como **parcial**.

Pendiente para completarlo:

1. Confirmar el hostname activo de Azure App Service y actualizar `API_BASE_URL` si cambió.
2. Habilitar una base MySQL accesible desde Azure, con `DB_USER`, `DB_PASS` y `JWT_SECRET` como variables protegidas (nunca en el repositorio).
3. Ejecutar y registrar un flujo remoto completo: iniciar sesión, consultar eventos, comprar una entrada y ver *Mis entradas*.

## Recorrido sugerido para la demostración

1. Registrar una cuenta CLIENTE e iniciar sesión.
2. Consultar un evento y registrar una compra.
3. Mostrar la compra en `Mis entradas` y reiniciar el backend para comprobar persistencia.
4. Habilitar una cuenta ADMIN, crear o editar un evento y mostrar que CLIENTE no puede acceder a esa ruta.
5. Explicar el control de capacidad y la respuesta de la API ante una operación no autorizada.
6. Mostrar el frontend publicado en Azure.

Consulta `01_Informe_Final.pdf` para el problema, alcance, requisitos, arquitectura, modelo de datos, backend, persistencia, seguridad, frontend, integración, despliegue, pruebas y conclusiones.
