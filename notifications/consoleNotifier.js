// Canal de notificación: otro notificador debe respetar notify({ subject, body }).
const consoleNotifier = {
  async notify({ subject, body }) {
    console.log(`[NOTIFICACIÓN] ${subject} — ${body}`);
  }
};

export default consoleNotifier;
