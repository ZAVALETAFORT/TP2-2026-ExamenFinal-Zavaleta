// Sincroniza la alerta mediante la regla de evaluación recibida.
export default async function syncAlert(id, dao, alertsDao, evaluate, notify) {
  const record = await dao.getById(id);
  const alert = record && evaluate(record);

  if (!alert) {
    await alertsDao.delete(id);
    return;
  }

  const saved = await alertsDao.save({ ...alert, [alertsDao.key]: id });

  // El fallo de notificación no modifica el registro guardado.
  try {
    await notify?.(saved);
  } catch (error) {
    console.error("[Alertas]", error.message);
  }
}
