import { Router } from "express";

export default function createAlertsRoutes(controller) {
  const router = Router();
  router.get("/", controller);
  return router;
}
