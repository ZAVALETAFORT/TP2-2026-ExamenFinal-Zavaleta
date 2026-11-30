import { Router } from "express";
import MemoryDao from "../dao/MemoryDao.js";
import Item from "../models/Item.js";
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

// Único lugar de ensamblado e inyección de dependencias.
export default function buildContainer() {
  const dao = new MemoryDao();

  // Alertas opcionales: otro DAO independiente y un canal inyectado.
  const alertsDao = new MemoryDao();
  const onChange = (id) => syncAlert(id, dao, alertsDao, consoleNotifier);

  // Serializa operaciones de escritura para no validar estados desactualizados.
  let pending = Promise.resolve();
  const write = (action) => {
    const result = pending.then(action);
    pending = result.catch(() => {});
    return result;
  };

  const controller = new Controller({
    create: (data) => write(() => create(data, dao, Item, onChange)),
    getAll: (filters) => getAll(dao, filters),
    getById: (id) => getById(id, dao),
    update: (id, changes) => write(() => update(id, changes, dao, onChange)),
    remove: (id) => write(() => remove(id, dao, onChange)),
  });

  const router = Router();
  router.use("/items", createRoutes(controller));
  router.use("/alerts", createAlertsRoutes(createAlertsController(() => getAll(alertsDao))));
  return router;
}
