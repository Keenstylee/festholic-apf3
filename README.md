# Festholic · Proyecto Final

Proyecto web académico para consultar eventos y gestionar entradas. La solución integra Angular, una API REST con Spring Boot y persistencia MySQL.

## Contenido de la entrega

- `02_Backend_SpringBoot/`: API REST y lógica de negocio.
- `03_Frontend_Angular/`: interfaz Angular con estilos SASS.
- `04_Base_de_Datos/`: scripts SQL de creación, datos iniciales y comprobación.
- `05_Pruebas_API/`: colecciones Postman e instrucciones para ejecutar las pruebas.
- `06_Evidencias/`: capturas y resultados registrados.
- `08_Entrega_Final/`: informe final en PDF, Word editable y Markdown.
- `compose.yaml`: alternativa para levantar MySQL con Docker Compose.

## Requisitos

Java 17, Maven, Node.js y npm, MySQL 8. Los puertos locales usados son 3306 (MySQL), 8080 (Spring Boot) y 4200 (Angular).

## Preparar la base de datos

Con MySQL Workbench, ejecuta `04_Base_de_Datos/01_crear_bd.sql`. Si las tablas aún no existen, inicia primero el backend para que Hibernate cree/actualice el esquema; luego ejecuta `04_Base_de_Datos/04_datos_iniciales.sql` para cargar los eventos de demostración. La capacidad configurada para esos eventos es académica y no representa un aforo oficial.

Para habilitar una cuenta ADMIN, registra una cuenta desde la web y ejecuta `04_Base_de_Datos/03_habilitar_admin.sql` con el correo de esa cuenta. No guardes contraseñas ni tokens reales en el repositorio.

## Iniciar el backend en PowerShell

Abre una terminal en `02_Backend_SpringBoot` y define las variables en la misma ventana. Reemplaza los valores por las credenciales locales de MySQL y un secreto JWT privado:

```powershell
$env:DB_USER="root"
$env:DB_PASS="TU_CONTRASEÑA_DE_MYSQL"
$env:JWT_SECRET="usa_un_secreto_local_largo_y_privado"
mvn spring-boot:run
```

Mantén esa terminal abierta.

## Iniciar Angular

En una segunda terminal, dentro de `03_Frontend_Angular`:

```powershell
npm ci
npm start
```

Abre http://localhost:4200. El proxy Angular envía las rutas `/api` al backend en localhost:8080. Para compilar Angular, ejecuta `npm run build`.

## Pruebas de la API

Importa `05_Pruebas_API/Festholic_Proyecto_Final.postman_collection.json` en Postman. Configura en Postman localmente la URL base y las credenciales de las cuentas de prueba. Registra un CLIENTE y habilita una cuenta ADMIN mediante el SQL indicado. Ejecuta las solicitudes en orden; utiliza una fecha futura en las variables de evento. Evita exportar o compartir variables que contengan contraseñas o tokens.

Los resultados de verificación disponibles están fechados el 16 de noviembre de 2026 en `06_Evidencias/RESULTADOS.md`. Incluyen pruebas de backend, integración con MySQL, interfaz, persistencia y compilación. Son ejecuciones registradas previamente, no una nueva corrida realizada al preparar esta entrega.

## Seguridad y alcance

Las contraseñas se almacenan con BCrypt y las rutas administrativas requieren el rol ADMIN. Las compras se asocian a la cuenta autenticada y respetan la capacidad del evento. La compra es académica: el sistema no cobra ni procesa pagos reales.

Las credenciales se configuran localmente mediante variables de entorno. El repositorio no proporciona una contraseña de acceso compartida; crea cuentas de prueba para tu demostración y conserva sus datos de forma privada.

## Despliegue

La consigna solicita la URL de la aplicación cuando el servicio utilizado lo permita. No he verificado un despliegue público completo de frontend, backend y base de datos; por eso esta entrega documenta el uso local y no presenta una URL pública como activa. El workflow existente de Azure compila/despliega el backend, pero por sí solo no acredita un despliegue integral.

## Rutas principales

| Ruta | Acceso |
|---|---|
| `/eventos` | Público |
| `/eventos/:id` | Público; compra con sesión |
| `/login`, `/registro` | Público |
| `/entradas` | Cuenta autenticada |
| `/admin/eventos` | ADMIN |
| `/admin/entradas` | ADMIN |

Consulta el informe final en `08_Entrega_Final/Informe_Final.pdf` y la guía paso a paso de esta página.
