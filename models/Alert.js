// Regla de negocio de ejemplo; no depende de HTTP ni del DAO.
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
