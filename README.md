# TP2-2026-ExamenFinal-Zavaleta — API REST

Base reutilizable para el examen final de Taller de Programación 2. Node.js, Express 5, JavaScript ESM y Zod. CRUD en RAM con validación, manejo de errores, filtros, paginación y ejemplo de alertas activas. Sin base de datos ni dependencias externas obligatorias.

## Instalación y ejecución

Requisitos: Node.js 22.9 o superior, npm y Git.

```bash
git clone --branch develop https://github.com/ZAVALETAFORT/TP2-2026-ExamenFinal-Zavaleta.git
cd TP2-2026-ExamenFinal-Zavaleta
npm ci
cp .env.example .env
npm start
```

Puerto predeterminado: 8080. Cambiar PORT en .env si es necesario. El archivo .env es opcional; en Windows puede copiarse manualmente. Los datos se pierden al reiniciar.

| Comando | Función |
| --- | --- |
| npm start | Iniciar API |
| npm run dev | Iniciar con recarga automática |
| npm test | Ejecutar pruebas unitarias y HTTP |

## Arquitectura

Ruta → validación → controlador → caso de uso → DAO. El container instancia las dependencias; las reglas de negocio viven en modelos y casos de uso, no en HTTP.

| Archivo o carpeta | Responsabilidad |
| --- | --- |
| index.js | Express, JSON, rutas, 404 y errorHandler |
| config/config.js | Configuración centralizada |
| container/container.js | Inyección directa; una instancia por DAO |
| routes/routes.js | CRUD y validación por endpoint |
| controllers/Controller.js | Traducción HTTP: req, res y status |
| models/Item.js | Entidad de ejemplo; adaptar atributos |
| schemas/itemSchema.js | Validación de body, params y query |
| useCases/ | Operaciones y reglas de negocio |
| dao/MemoryDao.js | Persistencia genérica con copias |
| errors/AppError.js | Errores de negocio con estado HTTP |
| middlewares/ | Validación Zod y errores JSON |
| alerts/syncAlert.js, models/Alert.js | Ejemplo opcional de alertas activas |
| routes/alertsRoutes.js, controllers/alertsController.js | Consulta de alertas |
| notifications/consoleNotifier.js | Notificador inyectado por consola |
| tests/ | Pruebas automatizadas y manuales |

| Caso de uso | Qué hace |
| --- | --- |
| create.js | Construye modelo inyectado, rechaza duplicados y guarda |
| getAll.js | Lista, filtra, ordena y pagina |
| getById.js | Busca por clave o devuelve error 404 |
| update.js | Modifica o devuelve error 404 |
| remove.js | Elimina o devuelve error 404 |

Los métodos DAO son async. El DAO devuelve null/false cuando falta el registro; los casos de uso deciden si esto es un error. Las escrituras se serializan en el container: una falla no bloquea la siguiente. No hay transacciones entre DAOs distintos ni aislamiento de lecturas entre escrituras relacionadas.

## Endpoints de práctica

| Método | Ruta | Éxito | Función |
| --- | --- | --- | --- |
| POST | /items | 201 | Crear |
| GET | /items | 200 | Listar |
| GET | /items/:id | 200 | Consultar |
| PUT | /items/:id | 200 | Modificar parcialmente |
| DELETE | /items/:id | 204 | Eliminar |
| GET | /alerts | 200 | Consultar alertas activas |

Ejemplo de entrada: `{"name":"Ejemplo","value":10,"limit":35}`. Los dos números son opcionales. El ID HTTP es entero positivo seguro; ajustar el schema para identificadores externos. Errores: `{"errorMsg":"mensaje"}`, con status correspondiente.

Filtros y orden: `GET /items?name=ejemplo&value=10&sort=-value`. name busca texto parcial sin distinguir mayúsculas; value filtra por igualdad. Orden permitido: name, -name, value, -value. Sin paginación se obtiene un array; con page o limit se devuelve `{page,limit,total,items}` (page 1, limit 5 por defecto; máximo 100 por página).

## Adaptar a una consigna

1. Cambiar el modelo y los schemas. Ajustar campos, tipos, rangos y enums.
2. Ajustar casos de uso a las reglas y los estados HTTP exactos. Usar AppError(message, statusCode).
3. Configurar las instancias y dependencias en container. Ajustar rutas y los parámetros que extrae el controlador.
4. Adaptar tests/api.test.js, tests/crud.test.js y tests/requests.http; actualizar el README.
5. Eliminar lo no pedido antes de entregar (rutas, controladores, casos de uso, métodos, schemas, imports y tests).

### Persistencia reutilizable

```js
const dao = new MemoryDao(); // id autogenerado o explícito
const productos = new MemoryDao("sku"); // identificador externo obligatorio
const repartidores = new MemoryDao("dni", datosIniciales); // precarga con claves únicas
```

- save(data) crea o reemplaza por clave (upsert); si se pide alta estricta, verificar existencia antes (create.js ya lo hace).
- update(id, changes) conserva la identidad. getById y delete usan la clave configurada.
- replaceMany([registroA, registroB]) reemplaza registros completos en un mismo DAO solo si existen todas sus claves. Útil para débitos/créditos; quitar si no se requiere.
- Cada instancia tiene memoria independiente. Para relaciones, inyectar los dos DAO en el mismo caso de uso. No crear DAO dentro de useCases/.

### Validación y reglas

El middleware validate usa safeParse y conserva la salida de Zod. Ejemplos para adaptar schemas:

```js
z.string().regex(/^[A-Za-z0-9]{8}$/) // clave externa
z.string().regex(/^\d{8}$/)          // DNI o legajo, conserva ceros
z.enum(["ACTIVO", "INACTIVO"])
z.number().int().positive()
z.iso.datetime({ offset: true })
z.enum(["true", "false"]).transform((value) => value === "true")
```

Para rutas con clave externa, cambiar idSchema y req.params.id a la clave correspondiente. Para PATCH, usar el schema parcial; no mantener PUT si no se pide. Para filtrar varios campos agregar sus schemas y usar getAll(dao, filters); false y 0 son valores válidos. Si el formato de paginación requerido difiere, adaptar el objeto de retorno.

### Alertas y dependencias externas

El ejemplo consulta el estado actual y guarda/elimina una alerta por recurso si value supera limit. onChange se inyecta en create, update y remove. La alerta se guarda antes de notificar; si falla la notificación, no se pierde el registro. Se notifica en cada escritura que deja una alerta activa.

Si se requiere historial, usar otro DAO con IDs propios y guardar un registro por evento; no reemplazar ni borrar alertas anteriores. Si solo se requiere un aviso, inyectar consoleNotifier directamente en el caso de uso.

Para cotización/API externa, usar un gateway inyectado (patrón del profesor, simulacro 08), async/await y try/catch para traducir el fallo a AppError; no agregar gateways si no se piden. No enviar correo real si el aviso por consola es suficiente.

### Patrones resueltos en los simulacros

Las ramas de práctica pertenecen al [repositorio de simulacros](https://github.com/ZAVALETAFORT/TP2-2026-EXAMEN-FINAL-Zavaleta); no a este repositorio.

| Rama | Referencia para adaptar |
| --- | --- |
| simulacro/01-turnos-medicos | Cupos, duplicados y cancelación |
| simulacro/02-control-stock | Upsert y alertas históricas |
| simulacro/03-flota-vehicular | Última lectura e historial |
| simulacro/04-billetera-virtual | Saldos y replaceMany |
| simulacro/05-helpdesk | Estados y PATCH |
| simulacro/06-cursos-universitarios | Relaciones y cupos cruzados |
| simulacro/07-despacho-logistico | Precarga, selección y booleanos |
| simulacro/08-polizas-seguros | Gateway, paginación y baja lógica |
| simulacro/09-molinetes-transporte | Fechas, saldo y bloqueo persistido |
| simulacro/10-subastas-online | Reloj, vencimiento y extensión |

No mezclar ramas completas: reutilizar únicamente el caso de uso o patrón pedido, respetando sus validaciones y contratos.

## Cómo probar

Manual: abrir tests/requests.http en VS Code con REST Client; ejecutar desde el alta en orden. Ajustar @baseUrl si cambia el puerto. Las solicitudes posteriores usan el ID devuelto por el alta; en Postman copiarlo manualmente. Reiniciar la API para repetir con memoria vacía.

Primer pedido por terminal:

```bash
curl -i -X POST http://localhost:8080/items \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ejemplo","value":10,"limit":35}'
```

Automático: ejecutar npm test desde la raíz, sin iniciar el servidor. Las pruebas usan node:test y assert; los datos y rutas se modifican al inicio de los archivos. La prueba HTTP inicia un servidor aislado en un puerto libre y lo cierra al finalizar.

## Limpieza antes de entregar

- Sin alertas: eliminar alerts/, models/Alert.js, notifications/, routes/alertsRoutes.js, controllers/alertsController.js y tests/alerts.test.js. Retirar sus imports, ruta, DAO y onChange en container y casos de uso; actualizar las pruebas HTTP.
- Sin filtros o paginación: retirar campos, lógica y middleware de query no utilizados.
- Sin alguna operación CRUD: retirar ruta, método del controller, conexión en container y caso de uso; quitar método DAO si no se usa.
- Sin precarga, clave externa o escritura conjunta: simplificar el DAO y sus pruebas conforme al ejercicio.

Ejecutar npm ci, npm test y pruebas manuales. Revisar git status y git ls-files; no incluir .env, node_modules ni código comentado que no se usa. Entregar la URL de GitHub según las indicaciones del profesor.
