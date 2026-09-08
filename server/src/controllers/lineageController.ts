import { Request, Response } from 'express';
import { getFullGraph, getAttributeLineage } from '../services/lineageService';

export const getFullGraphController = async (req: Request, res: Response): Promise<void> => {
    try {
        const graph = await getFullGraph();

        res.status(200).json({
            success: true,
            data: graph
        });
    } catch (error) {
        console.error('Error fetching full graph:', error);
        res.status(500).json({ success: false, message: 'Internal server error while fetching full graph.' });
    }
};

export const getAttributeLineageController = async (req: Request, res: Response): Promise<void> => {
    try {
        // Validation and default assignment is handled by Zod middleware
        const id = req.params.id as string;
        const depth = req.query.depth as unknown as number;
        const direction = req.query.direction as string;
        const mode = req.query.mode as string;

        const graph = await getAttributeLineage(id, depth, direction, mode);

        res.status(200).json({
            success: true,
            data: graph,
            meta: {
                id,
                depth,
                direction,
                mode
            }
        });
    } catch (error) {
        console.error('Error fetching attribute lineage:', error);
        res.status(500).json({ success: false, message: 'Internal server error while fetching attribute lineage.' });
    }
};

export const getImpactAnalysisController = async (req: Request, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const depth = req.query.depth as unknown as number;

        // Impact Analysis is strictly downstream
        const graph = await getAttributeLineage(id, depth, 'downstream');

        res.status(200).json({
            success: true,
            data: graph,
            meta: {
                id,
                depth,
                direction: 'downstream'
            }
        });
    } catch (error) {
        console.error('Error fetching impact analysis:', error);
        res.status(500).json({ success: false, message: 'Internal server error while fetching impact analysis.' });
    }
};
