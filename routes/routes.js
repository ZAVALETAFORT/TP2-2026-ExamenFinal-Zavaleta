import { Router } from "express";
import validate, { validateParams, validateQuery } from "../middlewares/validate.js";
import { idSchema, createSchema, updateSchema, querySchema } from "../schemas/itemSchema.js";

// Cada ruta valida su entrada antes de invocar al controlador.
export default function createRoutes(controller) {
  const router = Router();
  router.get("/", validateQuery(querySchema), controller.list);
  router.get("/:id", validateParams(idSchema), controller.get);
  router.post("/", validate(createSchema), controller.create);
  router.put("/:id", validateParams(idSchema), validate(updateSchema), controller.update);
  router.delete("/:id", validateParams(idSchema), controller.remove);
  return router;
}
