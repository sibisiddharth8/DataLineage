import { z } from 'zod';

export const AttributeSchema = z.object({
    _id: z.string(),
    name: z.string(),
    type: z.string().optional(),
    description: z.string().optional(),
    tableName: z.string().optional(),
    systemName: z.string().optional(),
}).passthrough(); // Allow extra properties

export const SearchAttributesResponseSchema = z.object({
    success: z.boolean(),
    data: z.array(AttributeSchema),
    meta: z.object({
        query: z.string(),
        page: z.number(),
        limit: z.number(),
        totalCount: z.number(),
        totalPages: z.number(),
        hasNextPage: z.boolean()
    })
});

export type Attribute = z.infer<typeof AttributeSchema>;
export type SearchAttributesResponse = z.infer<typeof SearchAttributesResponseSchema>;
