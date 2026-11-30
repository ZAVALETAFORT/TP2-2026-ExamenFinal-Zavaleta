import { Router } from "express";

// Solo consulta: no recibe un body, por eso no necesita un schema.
export default function createAlertsRoutes(controller) {
  const router = Router();
  router.get("/", controller);
  return router;
}
