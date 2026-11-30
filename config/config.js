// Lee y valida el puerto configurado en el entorno.
export const PORT = Number(process.env.PORT ?? 8080);

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT inválido");
}
