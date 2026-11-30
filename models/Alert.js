// Modelo de alerta: representa una alerta generada cuando un valor supera un límite.
export default class Alert {
  constructor(item) {
    this.id = item.id;
    this.name = item.name;
    this.value = item.value;
    this.limit = item.limit;
    this.alert = "Límite superado";
  }
}

export function evaluateAlert(item) {
  return Number.isFinite(item.value) && Number.isFinite(item.limit) && item.value > item.limit
    ? new Alert(item) : null;
}
