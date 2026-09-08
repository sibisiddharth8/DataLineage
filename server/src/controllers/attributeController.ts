import { Request, Response } from 'express';
import { searchAttributes } from '../services/attributeService';

export const searchAttributesController = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = req.query.q as string;
        const page = req.query.page as unknown as number;
        const limit = req.query.limit as unknown as number;
        
        const skip = (page - 1) * limit;

        const { attributes, totalCount } = await searchAttributes(query, skip, limit);
        const totalPages = Math.ceil(totalCount / limit);
        const hasNextPage = page < totalPages;

        res.status(200).json({
            success: true,
            data: attributes,
            meta: {
                query,
                page,
                limit,
                totalCount,
                totalPages,
                hasNextPage
            }
        });
    } catch (error) {
        console.error('Error searching attributes:', error);
        res.status(500).json({ success: false, message: 'Internal server error while searching attributes.' });
    }
};
