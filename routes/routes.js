import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";

// Define las rutas CRUD. Recibe el controlador, los schemas y la configuración HTTP.
export default function createRoutes(
  controller,
  { idSchema, createSchema, updateSchema, querySchema },
  { param = "id", updateMethod = "put" } = {},
) {
  const router = Router();
  const path = "/:" + param;

  // Cada middleware valida la entrada antes de ejecutar el controlador.
  router.get("/", validateQuery(querySchema), controller.list);
  router.get(path, validateParams(idSchema), controller.get);
  router.post("/", validate(createSchema), controller.create);
  router[updateMethod](path, validateParams(idSchema), validate(updateSchema), controller.update);
  router.delete(path, validateParams(idSchema), controller.remove);

  return router;
}
