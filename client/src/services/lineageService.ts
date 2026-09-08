import apiClient from '../api/apiClient';
import { LineageResponseSchema, type LineageResponse } from '../schemas/lineageSchema';

export const getAttributeLineage = async (id: string, depth = 3, direction = 'both', mode = 'graph'): Promise<LineageResponse> => {
    const response = await apiClient.get(`/lineage/attribute/${encodeURIComponent(id)}`, {
        params: { depth, direction, mode }
    });
    return LineageResponseSchema.parse(response.data);
};

export const getImpactAnalysis = async (id: string, depth = 3): Promise<LineageResponse> => {
    const response = await apiClient.get(`/lineage/impact/${encodeURIComponent(id)}`, {
        params: { depth }
    });
    return LineageResponseSchema.parse(response.data);
};

export const getFullGraph = async (): Promise<LineageResponse> => {
    const response = await apiClient.get('/lineage/graph/full');
    return LineageResponseSchema.parse(response.data);
};
