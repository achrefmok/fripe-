import { z } from "zod";
import { AUDIENCES } from "./audience";

// Séparé d'audience.ts : les filtres l'importent dans le navigateur, où Zod pèserait 31 Ko pour rien.
const firstValue = (value: unknown) => (Array.isArray(value) ? value[0] : value);

// Le paramètre « pour » de l'adresse : toute valeur inconnue est ignorée, jamais une erreur.
export const audienceParam = z.preprocess(firstValue, z.enum(AUDIENCES).optional().catch(undefined));
