// Canal de notificación que escribe el asunto y el mensaje en consola.
const consoleNotifier = {
  async notify({ subject, body }) {
    console.log(`[NOTIFICACIÓN] ${subject} — ${body}`);
  }
};

export default consoleNotifier;
