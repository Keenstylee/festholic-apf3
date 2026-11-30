# PROYECTO FINAL — FESTHOLIC

**Curso:** Desarrollo Web Integrado  |  **Sección:** 29026  |  **Estudiante:** Keenscy Kennedy Sanchez Quispe  |  **UTP · 2026**

## 1. Portada y resumen ejecutivo

En este informe presento la versión final de Festholic, una aplicación web académica para explorar eventos y gestionar entradas. Integré Angular con una API REST desarrollada en Spring Boot y una base de datos MySQL; incorporé autenticación JWT, autorización por roles, validación de datos y estilos SASS.

El flujo principal conecta la interfaz con la API y persiste usuarios, eventos y entradas en MySQL. Registré resultados de pruebas funcionales e integración en las evidencias del repositorio. La aplicación está preparada para ejecutarse localmente. Aunque el repositorio conserva un workflow de Azure para el backend, no verifiqué un despliegue integral de frontend, backend y base de datos; por eso identifico el despliegue como pendiente y no declaro una URL pública.

## 2. Problema, objetivos y alcance final

Quise resolver la dispersión entre la consulta de eventos y el registro de las entradas de cada cuenta. Festholic reúne un catálogo público, la administración de eventos y la consulta de compras en una misma experiencia.

Mi objetivo fue consolidar una solución web que conecte frontend, backend, seguridad y persistencia, y documentar cómo instalarla, ejecutarla y comprobar sus funciones.

- Incluí registro e inicio de sesión, catálogo y detalle de eventos, filtros, administración por rol, compra académica de entradas y consulta de las entradas propias.
- Incluí validaciones de datos, control de capacidad, bloqueo transaccional para compras concurrentes y persistencia relacional.
- La compra no procesa pagos reales. No implementé recuperación de contraseña ni verifiqué el despliegue de los tres componentes en un entorno público.

## 3. Requerimientos funcionales finales

| Código | Requerimiento | Estado | Evidencia / alcance |
| --- | --- | --- | --- |
| RF01 | Consultar catálogo, detalle y filtrar eventos por fecha. | Cumplido | GET /api/eventos; búsqueda por fecha; pruebas de interfaz/API. |
| RF02 | Registrar cuentas e iniciar sesión. | Cumplido | POST /api/auth/registro y /login; JWT. |
| RF03 | Consultar perfil y recuperar la sesión autenticada. | Cumplido | GET /api/auth/me requiere JWT. |
| RF04 | Crear, editar y eliminar eventos solo como ADMIN. | Cumplido | POST, PUT y DELETE /api/eventos; Spring Security y guard ADMIN. |
| RF05 | Registrar compras de entradas asociadas al cliente autenticado. | Cumplido | POST /api/entradas; se rechaza comprar para otra cuenta. |
| RF06 | Consultar las entradas propias y permitir consulta administrativa. | Cumplido | GET /api/entradas/mis autenticado; GET general solo ADMIN. |
| RF07 | Respetar capacidad disponible e impedir sobreventa concurrente. | Cumplido | Bloqueo pesimista y transacción; escenario de concurrencia documentado. |
| RF08 | Validar entradas de datos y responder ante errores de negocio. | Cumplido | Bean Validation, respuestas 401/403/404 y formularios Angular. |
| RF09 | Guardar datos y conservarlos al reiniciar la aplicación. | Cumplido | JPA/Hibernate con MySQL; evidencia de persistencia. |
| RF10 | Mostrar afiche opcional del evento. | Cumplido | Campo imagen_url y validación de URL/ruta local. |
| RF11 | Desplegar la aplicación integral en un servicio accesible. | Pendiente de verificación | Workflow existente solo describe publicación del backend; no encontré evidencia de frontend y base de datos desplegados juntos. |

## 4. Arquitectura final

```text
PERSONA USUARIA / NAVEGADOR
↓ HTTP local en desarrollo
FRONTEND ANGULAR 21 · TypeScript · SASS · puerto 4200
↓ /api mediante proxy · JSON · Authorization: Bearer JWT
API REST SPRING BOOT 3.4.5 · JAVA 17 · puerto 8080
├── Spring Security + JWT · control de roles
├── Controladores → servicios → repositorios Spring Data JPA
↓ Hibernate / JDBC
MYSQL 8 · base festholic · puerto 3306
```

En ejecución local configuré Angular para reenviar /api al backend local; el navegador no se conecta directamente a MySQL. Para el despliegue, el repositorio incluye un workflow Azure que compila y publica el artefacto Spring Boot. No verifiqué un frontend público, una base de datos administrada conectada ni un recorrido integral fuera del entorno local. Por tanto, el diagrama de producción se considera pendiente.

## 5. Modelo de datos final

| Entidad | Atributos principales | Relaciones / reglas |
| --- | --- | --- |
| usuario | id, nombre, email único, password, rol | Una cuenta puede tener muchas entradas. Password se serializa como solo escritura y se almacena con BCrypt. |
| evento | id, nombre, lugar, fecha, capacidad, activo, imagen_url opcional | Un evento puede tener muchas entradas. Valido fecha no pasada, capacidad positiva y aforo vendido. |
| entrada | id, usuario_id, evento_id, cantidad, fecha_compra, estado | Cada entrada pertenece a una cuenta y a un evento; cantidad mínima 1. |

```text
USUARIO 1 ───────── N ENTRADA N ───────── 1 EVENTO
Clave foránea: entrada.usuario_id → usuario.id
Clave foránea: entrada.evento_id → evento.id
```

Las entidades se mapean con JPA a las tablas usuario, evento y entrada. Los roles y el estado de la entrada se guardan como enumeraciones. El campo imagen_url puede estar vacío y tiene una longitud máxima de 1000 caracteres.

## 6. Backend Spring Boot

Organicé el backend en controladores, servicios, repositorios, modelos, DTO y configuración de seguridad. Los controladores reciben las solicitudes HTTP; los servicios aplican reglas de negocio; los repositorios usan Spring Data JPA para leer y persistir las entidades.

| Controlador / base | Endpoints principales | Acceso |
| --- | --- | --- |
| AuthController /api/auth | POST /registro · POST /login · GET /me | Registro/login públicos; /me requiere JWT. |
| EventoController /api/eventos | GET / · GET /{id} · GET /buscar?fecha=AAAA-MM-DD | Lectura pública. |
| EventoController /api/eventos | POST / · PUT /{id} · DELETE /{id} | Solo ADMIN. |
| EntradaController /api/entradas | POST / · GET /mis · GET / | Compra autenticada propia; /mis propio; GET general ADMIN. |

Implementé los servicios AuthService, EventoService y EntradaService con sus implementaciones. Los repositorios UsuarioRepository, EventoRepository y EntradaRepository amplían JpaRepository. Apliqué Bean Validation a solicitudes y entidades, y usé respuestas HTTP 201 al crear y 204 al eliminar correctamente.

## 7. Persistencia y transacciones

Utilicé JPA/Hibernate para mapear y persistir usuarios, eventos y entradas en MySQL. La configuración aplica ddl-auto=update para crear o ajustar el esquema al iniciar. Incluí scripts de creación de la base, datos iniciales, verificación y asignación del rol ADMIN.

Definí consultas JPQL para buscar eventos activos por fecha, bloquear un evento durante una operación sensible y sumar las entradas activas vendidas. Las operaciones de compra y ajuste de capacidad se ejecutan en transacciones con aislamiento READ_COMMITTED y bloqueo PESSIMISTIC_WRITE del evento.

Antes de confirmar una compra compruebo que el evento esté activo y que haya aforo suficiente. Evito reducir la capacidad por debajo de lo vendido y evito reactivar un evento agotado sin ampliar su capacidad. Mantengo la integridad referencial al impedir borrar un evento con ventas asociadas.

## 8. Seguridad

Configuré Spring Security sin sesión de servidor y con autenticación JWT. La API valida el token Bearer mediante un filtro; las contraseñas se comparan y almacenan usando BCrypt. El endpoint /api/auth/me permite restaurar la identidad desde la sesión frontend.

| Rol / estado | Permisos principales |
| --- | --- |
| Público | Consultar eventos, registrarse e iniciar sesión. |
| CLIENTE | Consultar perfil, comprar entradas para su propia cuenta y ver /api/entradas/mis. |
| ADMIN | Funciones de CLIENTE y CRUD de eventos y consulta general de entradas. |
| Sin token / sin permiso | La API responde 401 si falta autenticación y 403 si el rol no autoriza la operación. |

La API vuelve a comprobar identidad y rol en servidor; no dependo únicamente de los guards de Angular. Los secretos de la base y del JWT se suministran por variables de entorno y no los incluyo en el informe ni en la colección Postman.

## 9. Frontend Angular

Construí una aplicación Angular standalone. Separé páginas, componentes, servicios, modelos y guards. Las rutas principales son /eventos, /eventos/:id, /login, /registro, /entradas, /admin/eventos, /admin/eventos/nuevo, /admin/eventos/:id/editar y /admin/entradas.

EventsPage consulta el catálogo a través de ApiService; DetailPage permite elegir cantidad y registrar compra; AuthPage resuelve registro e inicio; TicketsPage presenta las entradas; AdminPage y EventFormPage cubren la administración. EventCardComponent y EventPosterComponent separan la presentación de tarjetas y afiches.

AuthService conserva el token en sessionStorage y el interceptor adjunta Authorization: Bearer a las solicitudes. authGuard protege las rutas de sesión y adminGuard restringe la administración. Los formularios validan campos requeridos, formato y límites. Las páginas presentan estados de carga y error.

Usé SASS, agrupé colores y variables en tokens, e incorporé la tipografía Inter localmente. La interfaz conserva una paleta de negro, morado y rosado; los afiches se muestran con su color original. La configuración de estilos es adaptable a escritorio y móvil.

## 10. Integración frontend-backend y problemas resueltos

- Al iniciar sesión, Angular envía credenciales a POST /api/auth/login, recibe el JWT y solicita /api/auth/me para confirmar la identidad y rol.
- El catálogo y detalle consultan /api/eventos; Angular convierte la selección de cantidad en POST /api/entradas. El backend valida autorización y capacidad, persiste la compra y Angular actualiza las entradas propias.
- La administración envía POST, PUT y DELETE a /api/eventos; los guards controlan navegación y Spring Security vuelve a validar el rol.

Durante la integración encontré que una base de datos ya existente no tenía la columna opcional imagen_url. Incorporé la columna al esquema mediante la actualización Hibernate y el ALTER TABLE documentado; después pude ejecutar el script de eventos iniciales. También identifiqué errores de autenticación MySQL al configurar las variables de PowerShell: la contraseña debe asignarse correctamente a DB_PASS en la misma terminal donde se inicia Maven. Dejé esos pasos explicados en el README para reproducirlos.

Las evidencias disponibles verifican las operaciones de API, la persistencia y la interfaz en las fechas documentadas. No afirmo una nueva comprobación final del arranque local posterior a esos incidentes.

## 11. Despliegue

| Componente | Servicio/configuración observada | Estado |
| --- | --- | --- |
| Backend | Workflow de GitHub Actions apunta a Azure Web App festholic-keenscy-2026. En la última ejecución registrada, Maven se lanzó desde la raíz, donde no existe pom.xml. | La compilación falló y el paso de despliegue quedó omitido; no hay publicación confirmada. |
| Frontend | Angular configurado para desarrollo local en :4200. | No encontré evidencia de publicación web en la nube. |
| Base de datos | MySQL local en :3306; compose.yaml facilita un contenedor local. | No encontré conexión documentada a una base de datos pública/administrada. |
| URL integral | No registrada. | Pendiente de verificar frontend + API + base de datos en un ambiente accesible. |

La guía solicita indicar el enlace cuando el servicio utilizado lo permita. Revisé los artefactos y la última ejecución de GitHub Actions: el build falló porque el workflow ejecutó Maven en la raíz del repositorio, donde no existe pom.xml; el job de despliegue fue omitido. Por eso no presento el enlace de Azure como si fuera la web integral funcionando. Para cerrar este punto debo corregir la ruta de compilación, configurar la conexión del backend a una base MySQL desplegada, publicar el frontend, ejecutar el flujo real y guardar evidencias.

## 12. Pruebas finales

Preparé un plan de pruebas funcionales y de seguridad orientado a flujos completos. Las evidencias disponibles corresponden a ejecuciones registradas entre el 15 y el 16 de noviembre de 2026; las presento como resultados existentes, no como nuevas pruebas ejecutadas al preparar este informe.

| Prueba final | Resultado esperado | Resultado documentado |
| --- | --- | --- |
| Registro e inicio de sesión válidos / inválidos | Crear CLIENTE o rechazar credenciales incorrectas; emitir JWT solo al autenticarse. | Incluido en las pruebas de autenticación e interfaz. |
| CRUD de evento y validación | ADMIN modifica evento; entradas inválidas se rechazan. | Pruebas de backend, Postman y capturas de formularios/admin. |
| CLIENTE accede a función ADMIN | La API responde 403. | Comprobado en integración. |
| Compra y consulta de entradas propias | La compra queda asociada al cliente y aparece en /mis. | Comprobado en integración y capturas. |
| Comprar entradas de otra cuenta | Acceso denegado. | Comprobado en integración. |
| Dos compras concurrentes que exceden aforo | Aceptar solo cantidades que caben; no sobreventa. | Una solicitud 201 y otra 400 en el escenario documentado; total vendido cinco. |
| Reducir capacidad por debajo de ventas / reactivar agotado | Operación rechazada hasta ampliar capacidad. | Comprobado en integración. |
| Persistencia tras reinicio | Eventos y compras siguen en MySQL. | Registro de persistencia existente. |
| Verificación registrada del proyecto | Backend, MySQL, API, UI y build. | 42 pruebas backend; 25 checks MySQL; 10 checks HTTP imágenes; 32 checks interfaz; Angular build aprobado. |

No se documentó una prueba de carga ni una ejecución completa contra el entorno público. Las rutas a logs y capturas están en 06_Evidencias/ y la colección reproducible está en 05_Pruebas_API/.

## 13. Manual breve de ejecución y uso

- Instalo Java 17, Maven, Node.js/npm y MySQL 8. En Workbench ejecuto 04_Base_de_Datos/01_crear_bd.sql.
- Inicio MySQL80 y, en PowerShell dentro de 02_Backend_SpringBoot, asigno DB_USER, DB_PASS y un JWT_SECRET privado en líneas separadas; ejecuto mvn spring-boot:run.
- Tras el primer arranque, ejecuto 04_Base_de_Datos/04_datos_iniciales.sql. En una segunda terminal, dentro de 03_Frontend_Angular, ejecuto npm ci y npm start; abro http://localhost:4200.
- Creo una cuenta por /registro. Para probar ADMIN, sustituyo el correo en 03_habilitar_admin.sql y ejecuto el script; inicio sesión nuevamente.
- Demuestro catálogo → detalle → compra → Mis entradas; después como ADMIN creo, edito y elimino un evento sin ventas. Muestro también una solicitud CLIENTE denegada al intentar administrar.
- Para Postman importo 05_Pruebas_API/Festholic_Proyecto_Final.postman_collection.json, configuro cuentas locales de prueba en las variables de la colección y ejecuto las solicitudes en orden. No exporto contraseñas ni tokens.

El README raíz contiene los comandos PowerShell y las rutas principales. La compra es una demostración académica y no cobra dinero.

## 14. Conclusiones y recomendaciones

Integré Angular, una API REST Spring Boot y MySQL en Festholic. Apliqué JWT y roles, validé operaciones de negocio, persistí entradas y controlé la capacidad concurrente. Los resultados de pruebas registrados respaldan los flujos funcionales en el entorno local.

Como siguiente paso recomiendo corregir el workflow para compilar desde 02_Backend_SpringBoot, configurar secretos y la URL de una base MySQL desplegada, publicar Angular, y probar login, permisos, compra y persistencia en la URL pública antes de registrar evidencias. También recomiendo repetir la colección Postman y la compilación desde una instalación limpia antes de la sustentación.
