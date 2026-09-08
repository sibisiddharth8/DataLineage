import { z } from 'zod';

export const searchAttributesSchema = z.object({
    query: z.object({
        q: z.string().default(''),
        page: z.string()
            .optional()
            .transform(val => val ? parseInt(val, 10) : 1)
            .refine(val => !isNaN(val) && val >= 1, {
                message: 'Page must be a number greater than or equal to 1'
            }),
        limit: z.string()
            .optional()
            .transform(val => val ? parseInt(val, 10) : 10)
            .refine(val => !isNaN(val) && val >= 1 && val <= 100, {
                message: 'Limit must be a number between 1 and 100'
            })
    })
});
