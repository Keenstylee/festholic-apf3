# PROYECTO FINAL

## Festholic: plataforma web para la gestión de eventos y entradas

**Curso:** Desarrollo Web Integrado  
**Sección:** 29026  
**Estudiante:** Keenscy Kennedy Sanchez Quispe  
**Institución:** Universidad Tecnológica del Perú  
**Año:** 2026

---

## Resumen

En este proyecto integré Festholic como una aplicación web para consultar eventos, crear una cuenta, iniciar sesión, administrar eventos con permisos de administrador y registrar compras académicas de entradas. Organicé la solución en un frontend desarrollado con Angular, una API REST desarrollada con Spring Boot y una base de datos MySQL. Apliqué autenticación mediante JWT, persistencia con JPA/Hibernate, validaciones y estilos SASS.

La aplicación utiliza el backend propio como punto de acceso a los datos. Los eventos de muestra se almacenan en MySQL y se consultan desde la API. La compra registra entradas para fines académicos; no procesa pagos en línea. El proyecto se ejecuta localmente. No cuento con un despliegue público verificado, por lo que no incluyo una URL de producción.

## 1. Introducción

Desarrollé Festholic para reunir en una sola web las funciones principales de consulta y administración de eventos. La aplicación permite que una persona visitante explore el catálogo y que una persona con cuenta pueda comprar entradas y revisar sus compras. El rol ADMIN permite gestionar eventos y consultar el registro general de entradas.

Para el proyecto final consolidé el trabajo previo en una arquitectura integrada: Angular consume la API REST de Spring Boot y esta API persiste los datos en MySQL. Así mantengo separadas la presentación, las reglas de negocio y el almacenamiento.

## 2. Objetivos

### Objetivo general

Consolidar una aplicación web funcional que integre frontend Angular, API REST Spring Boot, persistencia MySQL y seguridad basada en roles.

### Objetivos específicos

- Implementar registro e inicio de sesión con autenticación JWT.
- Consultar eventos y aplicar filtros en el catálogo.
- Permitir el mantenimiento de eventos a cuentas ADMIN.
- Registrar compras de entradas y mostrar las compras de cada cuenta.
- Validar datos en el frontend y el backend.
- Documentar la instalación, ejecución y comprobación del sistema.

## 3. Arquitectura y tecnologías

Organicé la solución de la siguiente manera:

**Navegador → Angular → API REST Spring Boot → JPA/Hibernate → MySQL**

Utilicé Angular y TypeScript para la interfaz, SASS para sus estilos, Spring Boot y Java 17 para la API, Spring Security y JWT para la autenticación y autorización, JPA/Hibernate para la persistencia, y MySQL como base de datos relacional. En desarrollo local, Angular se ejecuta en el puerto 4200, Spring Boot en el 8080 y MySQL en el 3306. El proxy de Angular reenvía las solicitudes `/api` al backend.

## 4. Funcionalidades implementadas

- Catálogo público de eventos con búsqueda y filtro por fecha.
- Registro de cuentas con rol CLIENTE e inicio de sesión.
- Autenticación JWT y recuperación de la sesión activa.
- Administración de eventos con operaciones de alta, consulta, edición y eliminación, restringidas al rol ADMIN.
- Registro de compras asociado a la cuenta autenticada y al evento seleccionado.
- Consulta de las entradas propias y vista administrativa del registro general.
- Validación de campos, permisos, capacidad disponible y errores de negocio.
- Presentación del afiche del evento cuando hay una URL válida.

La compra es una operación académica de registro de entradas. No hay integración con una pasarela de pagos ni cobro real.

## 5. Persistencia y reglas de negocio

Persistí usuarios, eventos y entradas en MySQL. Las relaciones permiten asociar cada entrada con su evento y con la cuenta que la compró. Hibernate crea o actualiza el esquema a partir de las entidades al iniciar el backend.

Apliqué controles para evitar que una compra exceda la capacidad disponible y para impedir que se reduzca la capacidad por debajo de las entradas ya vendidas. En las operaciones concurrentes de compra y modificación de capacidad se utiliza bloqueo transaccional sobre el evento. También se conserva la integridad referencial al intentar eliminar eventos con compras asociadas.

Incluí scripts SQL para crear la base, cargar datos iniciales de demostración, verificar registros y habilitar una cuenta ADMIN mediante el correo que se elija. La capacidad de 100 entradas de los registros de ejemplo es un dato de demostración académica, no un aforo oficial.

## 6. Seguridad

Protegí las contraseñas con BCrypt. El backend genera y valida tokens JWT, restringe las funciones administrativas al rol ADMIN y limita cada cuenta CLIENTE a sus propias compras. La API verifica la identidad también en las operaciones de compra; la protección visual de rutas del frontend no sustituye la autorización del servidor.

Las credenciales locales se configuran mediante variables de entorno. No incluí contraseñas reales ni tokens en el repositorio. Para la demostración, cada persona debe crear sus propias cuentas de prueba y configurar un secreto JWT privado.

## 7. Pruebas y resultados registrados

Documenté los resultados de verificación existentes en `06_Evidencias/RESULTADOS.md`. El registro del 16 de noviembre de 2026 informa 42 pruebas de backend aprobadas, 25 comprobaciones de integración con MySQL, 10 comprobaciones HTTP de imágenes, 32 comprobaciones de interfaz y una compilación Angular aprobada. También se documentó la persistencia tras reiniciar el backend.

La prueba de concurrencia registrada enfrentó dos compras de cuatro entradas para un evento con cinco cupos: una compra fue aceptada y la otra rechazada; después se comprobó la compra del cupo restante. Las capturas de pantalla y salidas de las pruebas se encuentran en `06_Evidencias/`.

Estos resultados corresponden a las ejecuciones anotadas en las evidencias, no a una nueva ejecución realizada para este informe. Las pruebas son funcionales y académicas; no representan una prueba de carga de producción.

## 8. Instalación y ejecución local

1. Instalo Java 17, Maven, Node.js y MySQL 8.
2. En MySQL Workbench ejecuto `04_Base_de_Datos/01_crear_bd.sql`.
3. En una terminal PowerShell, dentro de `02_Backend_SpringBoot`, configuro `DB_USER`, `DB_PASS` y `JWT_SECRET`; después ejecuto `mvn spring-boot:run`.
4. Después de iniciar por primera vez el backend actualizado, ejecuto `04_Base_de_Datos/04_datos_iniciales.sql` en MySQL Workbench.
5. En una segunda terminal, dentro de `03_Frontend_Angular`, ejecuto `npm ci` y `npm start`.
6. Abro `http://localhost:4200` en el navegador.

El archivo `README.md` contiene los comandos completos para PowerShell, requisitos, rutas y pasos de demostración. La colección Postman documenta las solicitudes para comprobar la API.

## 9. Despliegue y limitaciones

La solución está documentada para ejecución local y el repositorio incluye el código fuente, archivos de base de datos, pruebas y evidencias. A la fecha de este informe no he verificado un despliegue completo de frontend, backend y base de datos en un servicio público; por ello no presento un enlace de producción como si estuviera activo. La consigna condiciona este enlace a que el servicio utilizado lo permita.

El sistema tampoco procesa pagos en línea, no implementa recuperación de contraseña y no incluye una prueba de carga. Estas funciones no forman parte del alcance que he implementado.

## 10. Conclusiones

Consolidé en Festholic la comunicación entre Angular, una API REST Spring Boot y MySQL. Implementé autenticación por token, autorización por roles, operaciones de administración, compras vinculadas a la cuenta, persistencia y validaciones de capacidad. La colección de API y las evidencias permiten revisar las funciones y los resultados registrados.

El desarrollo me permitió integrar los temas centrales del curso en una aplicación completa y documentar cómo instalarla, ejecutarla y comprobarla en un entorno local. También identifiqué que la publicación en un servicio público requiere configurar y verificar por separado la aplicación y su base de datos.

## 11. Organización de la entrega

- `02_Backend_SpringBoot/`: código de la API Spring Boot.
- `03_Frontend_Angular/`: aplicación Angular y estilos SASS.
- `04_Base_de_Datos/`: scripts SQL de creación, configuración, datos iniciales y verificación.
- `05_Pruebas_API/`: colección Postman e instrucciones para usarla.
- `06_Evidencias/`: capturas, resultados y registros de verificación.
- `README.md`: guía principal de instalación y uso.
