// Representa una alerta activa.
export default class Alert {
  constructor(record) {
    this.id = record.id;
    this.name = record.name;
    this.value = record.value;
    this.limit = record.limit;
    this.alert = "Límite superado";
  }
}

export function evaluateAlert(record) {
  return Number.isFinite(record.value) && Number.isFinite(record.limit) && record.value > record.limit
    ? new Alert(record) : null;
}

// Construye el contenido de la notificación.
export function formatAlert(alert) {
  return { subject: alert.alert, body: alert.name + ": " + alert.value };
}
