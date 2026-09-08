import apiClient from '../api/apiClient';
import { SearchAttributesResponseSchema, type SearchAttributesResponse } from '../schemas/attributeSchema';

export const searchAttributes = async (query: string, page = 1, limit = 10): Promise<SearchAttributesResponse> => {
    const response = await apiClient.get('/attributes/search', {
        params: { q: query, page, limit }
    });

    return SearchAttributesResponseSchema.parse(response.data);
};
