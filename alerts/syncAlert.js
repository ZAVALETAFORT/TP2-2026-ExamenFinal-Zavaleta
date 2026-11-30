import { evaluateAlert } from "../models/Alert.js";

// Mantiene las alertas activas sincronizadas con el recurso original.
export default async function syncAlert(id, dao, alertsDao, notifier) {
  const item = await dao.getById(id);
  const alert = item && evaluateAlert(item);

  // Si desaparece el recurso o se normaliza el valor, desaparece su alerta.
  if (!alert) {
    await alertsDao.delete(id);
    return;
  }

  await alertsDao.save(alert);

  // El aviso se realiza después de guardar. Su fallo no revierte la operación.
  try {
    await notifier?.notify({ subject: alert.alert, body: alert.name + ": " + alert.value });
  } catch (error) {
    console.error("[Alertas]", error.message);
  }
}
