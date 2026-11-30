// Sincroniza alertas activas mediante una regla y un notificador inyectados.
export default async function syncAlert(id, dao, alertsDao, evaluate, notify) {
  const record = await dao.getById(id);
  const alert = record && await evaluate(record);

  // Si la regla no genera una alerta, elimina el registro relacionado.
  if (!alert) {
    await alertsDao.delete(id);
    return;
  }

  // Conserva una alerta activa por clave.
  const saved = await alertsDao.save({ ...alert, [alertsDao.key]: id });

  // El fallo de notificación no modifica el registro guardado.
  try {
    await notify?.(saved);
  } catch (error) {
    console.error("[Alertas]", error.message);
  }
}
