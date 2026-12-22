import { z } from 'zod';
import { objectId } from '../../shared/validation/common.js';

const zonaValida = (zona) => {
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: zona });
        return true;
    } catch {
        return false;
    }
};

export const estadisticasEnlaceSchema = {
    params: z.object({ id: objectId }),
    query: z.object({
        dias: z.coerce.number().int().refine((d) => [7, 30, 90].includes(d)).catch(30),
        tz: z.string().max(64).refine(zonaValida).catch('UTC'),
    }),
};
