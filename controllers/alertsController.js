// Ejecuta una consulta inyectada y devuelve su resultado en JSON.
export default function createAlertsController(list) {
  return async (req, res) => res.json(await list());
}
