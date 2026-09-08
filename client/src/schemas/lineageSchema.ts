import { z } from 'zod';

export const NodeSchema = z.object({
    id: z.string(),
    labels: z.array(z.string()),
    properties: z.record(z.string(), z.any())
});

export const EdgeSchema = z.object({
    id: z.string(),
    type: z.string(),
    startNode: z.string(),
    endNode: z.string(),
    properties: z.record(z.string(), z.any())
});

export const GraphDataSchema = z.object({
    nodes: z.array(NodeSchema),
    edges: z.array(EdgeSchema),
    paths: z.array(z.array(EdgeSchema)).optional(),
    totalPaths: z.number().optional()
});

export const LineageResponseSchema = z.object({
    success: z.boolean(),
    data: GraphDataSchema,
    meta: z.object({
        id: z.string().optional(),
        depth: z.number().optional(),
        direction: z.string().optional(),
        mode: z.string().optional()
    }).optional()
});

export type GraphNode = z.infer<typeof NodeSchema>;
export type GraphEdge = z.infer<typeof EdgeSchema>;
export type GraphData = z.infer<typeof GraphDataSchema>;
export type LineageResponse = z.infer<typeof LineageResponseSchema>;
