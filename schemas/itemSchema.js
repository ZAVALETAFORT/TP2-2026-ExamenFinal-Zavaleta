import { z } from "zod";

// Los parámetros de URL son strings: convertir solo enteros positivos seguros.
const positiveInt = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(z.number().int().positive());

export const idSchema = z.object({ id: positiveInt });

// Cambiar estos campos según la consigna.
export const createSchema = z.strictObject({
  name: z.string().trim().min(1),
  value: z.number().optional(),
  limit: z.number().optional(),
});

// PUT parcial; reutilizar en PATCH si la consigna lo requiere.
export const updateSchema = createSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Debe enviar al menos un campo" },
);

// La lista de campos permitidos evita filtros y órdenes arbitrarios.
export const querySchema = z.strictObject({
  name: z.string().trim().min(1).optional(),
  value: z.string().trim().min(1).pipe(z.coerce.number()).optional(),
  sort: z.enum(["name", "-name", "value", "-value"]).optional(),
  page: positiveInt.optional(),
  limit: positiveInt.pipe(z.number().max(100)).optional(),
});
