// Consulta las alertas usando el caso de uso recibido por inyección.
export default function createAlertsController(listAlerts) {
  return async (req, res) => res.json(await listAlerts());
}
