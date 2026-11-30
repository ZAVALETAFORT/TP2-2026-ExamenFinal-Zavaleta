import { Router } from "express";

// Registra una ruta de consulta.
export default function createAlertsRoutes(controller) {
  const router = Router();
  router.get("/", controller);
  return router;
}
