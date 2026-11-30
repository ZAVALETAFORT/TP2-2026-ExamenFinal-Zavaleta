# Taller de Programación 2 - Examen Final - Moises Zavaleta

API REST con Node.js, Express y Zod, separada en capas, con persistencia en memoria, CRUD, validaciones y notificaciones por consola.

## Instalación y ejecución

Requisitos: Node.js 22.9 o superior.

```bash
npm ci
npm start
npm run dev
npm test
```

Servidor: http://localhost:8080

El puerto se configura mediante la variable `PORT` en el archivo `.env`.

## Endpoints


| Método | Ruta         | Respuesta                 |
| --------- | -------------- | --------------------------- |
| POST    | `/items`     | 201 - Recurso creado      |
| GET     | `/items`     | 200 - Listado de recursos |
| GET     | `/items/:id` | 200 - Recurso encontrado  |
| PUT     | `/items/:id` | 200 - Recurso actualizado |
| DELETE  | `/items/:id` | 204 - Recurso eliminado   |
| GET     | `/alerts`    | 200 - Alertas activas     |

Ejemplo de entrada:

```json
{
  "name": "Ejemplo",
  "value": 10,
  "limit": 35
}
```

Los errores se devuelven con su código HTTP correspondiente.

```json
{
  "errorMsg": "Recurso inexistente"
}
```

## Estructura

```text
├── alerts/          Gestión de alertas
├── config/          Variables de entorno
├── container/       Inyección de dependencias
├── controllers/     Solicitudes y respuestas HTTP
├── dao/             Persistencia en memoria
├── errors/          Errores de aplicación
├── middlewares/     Validación y manejo de errores
├── models/          Entidades
├── notifications/   Notificaciones por consola
├── routes/          Endpoints
├── schemas/         Validaciones Zod
├── tests/           Pruebas automatizadas y manuales
├── useCases/        Lógica de negocio
├── .env.example     Configuración de ejemplo
├── index.js         Inicio del servidor
└── package.json     Dependencias y scripts
```

Flujo de una solicitud:

```text
Router -> Middleware -> Controller -> UseCase -> DAO
```

El `container` instancia e inyecta las dependencias. Los casos de uso contienen las reglas de negocio y no dependen de Express. El modelo y los schemas definen los campos del recurso. El DAO, el controlador y el router se reutilizan con una clave configurable.

```js
const controller = new Controller(useCases, dao.key);
createRoutes(controller, schemas, { param: dao.key, updateMethod: "put" });
```

## Persistencia

`MemoryDao.js` permite reutilizar el mismo DAO para distintas entidades.

```js
const dao = new MemoryDao();
const records = new MemoryDao("code", initialData);
```


| Método                | Función                           |
| ------------------------ | ------------------------------------ |
| `getAll()`             | Listar registros                   |
| `getById(id)`          | Buscar por clave                   |
| `save(data)`           | Crear o reemplazar                 |
| `update(id, changes)`  | Actualizar                         |
| `delete(id)`           | Eliminar                           |
| `replaceMany(records)` | Actualizar registros conjuntamente |

Cada instancia tiene sus propios registros y una clave configurable. Los datos se pierden al reiniciar el servidor. `replaceMany` valida todos los registros antes de reemplazarlos en el mismo DAO.

## Validaciones

El middleware `validate.js` utiliza los schemas de Zod para validar el body, params y query.

```js
router.post("/", validate(createSchema), controller.create);
router.get("/:id", validateParams(idSchema), controller.get);
router.get("/", validateQuery(querySchema), controller.list);
```


| Validación           | Función               |
| ----------------------- | ------------------------ |
| `z.string()`          | Texto                  |
| `z.number()`          | Número                |
| `z.boolean()`         | Booleano               |
| `z.enum(["A", "B"])`  | Valores permitidos     |
| `.min(n)` / `.max(n)` | Límites               |
| `.length(n)`          | Longitud exacta        |
| `.regex(...)`         | Expresión regular     |
| `.int()`              | Número entero         |
| `.positive()`         | Número positivo       |
| `.optional()`         | Campo opcional         |
| `.partial()`          | Actualización parcial |
| `z.iso.datetime()`    | Fecha y hora ISO       |

## Filtros y paginación

Los filtros se validan en el schema. El container configura los campos de búsqueda parcial; los demás se comparan por igualdad. `getAll` admite el nombre de la colección paginada como cuarto argumento.

```http
GET /items?name=ejemplo
GET /items?value=10
GET /items?sort=name
GET /items?sort=-value
GET /items?page=1&limit=5
```

Sin paginación se devuelve un array; con paginación se incluyen `page`, `limit`, `total` y la colección de registros.

## Alertas y notificaciones

La evaluación y la notificación se reciben por inyección. El modelo actual genera una alerta cuando `value` supera `limit`. Al normalizar el valor o eliminar el recurso, se retira la alerta.

## Testing

```bash
npm test
```


| Archivo                | Prueba                           |
| ------------------------ | ---------------------------------- |
| `tests/crud.test.js`   | CRUD, DAO y filtros              |
| `tests/alerts.test.js` | Alertas y notificaciones         |
| `tests/api.test.js`    | Endpoints HTTP                   |
| `tests/requests.http`  | Pruebas manuales con REST Client |
