import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";

// Registra las rutas y sus validaciones.
export default function createRoutes(controller, { idSchema, createSchema, updateSchema, querySchema }) {
  const router = Router();
  router.get("/", validateQuery(querySchema), controller.list);
  router.get("/:id", validateParams(idSchema), controller.get);
  router.post("/", validate(createSchema), controller.create);
  router.put("/:id", validateParams(idSchema), validate(updateSchema), controller.update);
  router.delete("/:id", validateParams(idSchema), controller.remove);
  return router;
}
