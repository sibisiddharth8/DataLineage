import { z } from 'zod';

export const getAttributeLineageSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Attribute ID is required')
    }),
    query: z.object({
        depth: z.string()
            .optional()
            .transform(val => val ? parseInt(val, 10) : 3)
            .refine(val => !isNaN(val) && val >= 1 && val <= 100, {
                message: 'Depth must be a number between 1 and 100'
            }),
        direction: z.enum(['both', 'upstream', 'downstream']).default('both'),
        mode: z.enum(['graph', 'info']).default('graph')
    })
});


export const getImpactAnalysisSchema = z.object({
    params: z.object({
        id: z.string().min(1, 'Attribute ID is required')
    }),
    query: z.object({
        depth: z.string()
            .optional()
            .transform(val => val ? parseInt(val, 10) : 3)
            .refine(val => !isNaN(val) && val >= 1 && val <= 100, {
                message: 'Depth must be a number between 1 and 100'
            })
    })
});
