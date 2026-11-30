import { Router } from "express";
import MemoryDao from "../dao/MemoryDao.js";
import Item from "../models/Item.js";
import { evaluateAlert, formatAlert } from "../models/Alert.js";
import * as itemSchemas from "../schemas/itemSchema.js";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";
import syncAlert from "../alerts/syncAlert.js";
import consoleNotifier from "../notifications/consoleNotifier.js";
import createAlertsController from "../controllers/alertsController.js";
import createAlertsRoutes from "../routes/alertsRoutes.js";

// Punto de ensamblado: crea las instancias y conecta las capas por inyección.
export default function buildContainer() {
  // Configuración del recurso: modelo, clave, schemas y filtros.
  const dao = new MemoryDao();
  const param = dao.key;
  const partialFields = ["name"];

  // Inyecta la evaluación y el envío de notificaciones.
  const alertsDao = new MemoryDao();
  const notify = (alert) => consoleNotifier.notify(formatAlert(alert));
  const onChange = (id) => syncAlert(id, dao, alertsDao, evaluateAlert, notify);

  // Encadena las escrituras para que se ejecuten una por vez.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {}); // Un error no bloquea la siguiente escritura.
    return result;
  };

  // Vincula cada operación con sus dependencias.
  const controller = new Controller({
    create: (data) => write(() => create(data, dao, Item, onChange)),
    getAll: (filters) => getAll(dao, filters, partialFields),
    getById: (id) => getById(id, dao),
    update: (id, changes) => write(() => update(id, changes, dao, onChange)),
    remove: (id) => write(() => remove(id, dao, onChange)),
  }, param);

  // Monta las rutas bajo sus prefijos.
  const router = Router();
  router.use("/items", createRoutes(controller, itemSchemas, { param }));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
