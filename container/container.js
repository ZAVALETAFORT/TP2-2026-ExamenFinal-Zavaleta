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

// Ensambla las dependencias.
export default function buildContainer() {
  const dao = new MemoryDao();

  // Configuración de alertas.
  const alertsDao = new MemoryDao();
  const notify = (alert) => consoleNotifier.notify(formatAlert(alert));
  const onChange = (id) => syncAlert(id, dao, alertsDao, evaluateAlert, notify);

  // Serializa las escrituras.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, dao, Item, onChange)),
    getAll: (filters) => getAll(dao, filters, ["name"]),
    getById: (id) => getById(id, dao),
    update: (id, changes) => write(() => update(id, changes, dao, onChange)),
    remove: (id) => write(() => remove(id, dao, onChange)),
  });

  const router = Router();
  router.use("/items", createRoutes(controller, itemSchemas));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
