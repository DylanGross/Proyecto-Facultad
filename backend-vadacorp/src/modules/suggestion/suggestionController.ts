import { Request, Response } from "express";
import { SuggestionService } from "./suggestionService";
import { prisma } from "../../lib/prismaClient";

export class SuggestionController {
    constructor(private readonly suggestionService: SuggestionService) {}

    // Create suggestion and assign to sellers
    createSuggestion = async (req: Request, res: Response): Promise<void> => {
        try {
            const { message, sellerIds } = req.body;
            const adminId = req.body.adminId;

            console.log("Data received in createSuggestion:", { message, sellerIds, adminId });

            // Validate that adminId exists
            if (!adminId) {
                res.status(400).json({ error: "Admin ID is required" });
                return;
            }

            // Verify that admin exists
            const admin = await prisma.admin.findUnique({
                where: { id: adminId }
            });

            console.log("Admin found:", admin);

            if (!admin) {
                res.status(400).json({ error: "Admin not found" });
                return;
            }

            // Use adminId directly
            const suggestion = await this.suggestionService.createSuggestionWithAssignment(
                message,
                adminId,
                sellerIds
            );
            res.status(201).json(suggestion);
        } catch (error) {
            console.error("Error creating suggestion:", error);
            res.status(500).json({ error: "Error creating suggestion" });
        }
    }

    // Get suggestions for a seller
    getSuggestionsBySeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellerId = parseInt(req.params.sellerId, 10);
            
            // Get pagination from query params
            const page = parseInt(req.query.page as string) || 1;
            const limit = parseInt(req.query.limit as string) || 10;
            const onlyUnseen = req.query.onlyUnseen === 'true';
            const pagination = { page, limit };
            
            const result = await this.suggestionService.findSuggestionsBySeller(sellerId, pagination, onlyUnseen);
            res.json(result);
        } catch (error) {
            console.error("Error getting suggestions:", error);
            res.status(500).json({ error: "Error getting suggestions" });
        }
    }

    updateSuggestion = async (req: Request, res: Response): Promise<void> => {
        console.log('🚀 START updateSuggestion');
        console.log('📋 Headers:', req.headers);
        console.log('🆔 Params:', req.params);
        console.log('📦 Body:', req.body);
        
        try {
            const id = parseInt(req.params.id, 10);
            const data = req.body;
            
            console.log('🔄 updateSuggestion - Parsed ID:', id);
            console.log('🔄 updateSuggestion - Data received:', JSON.stringify(data, null, 2));
            console.log('🔄 updateSuggestion - Data type:', typeof data);
            console.log('🔄 updateSuggestion - Data keys:', Object.keys(data));
            
            const suggestion = await this.suggestionService.updateSuggestion(id, data);
            
            console.log('✅ updateSuggestion - Suggestion updated:', suggestion);
            console.log('🏁 END updateSuggestion SUCCESS');
            
            res.json(suggestion);
        } catch (error) {
            console.error("💥 Error updating suggestion:", error);
            console.log('🏁 END updateSuggestion WITH ERROR');
            res.status(500).json({ error: "Error updating suggestion" });
        }
    }

    deleteSuggestion = async (req: Request, res: Response): Promise<void> => {
        try {
            const id = parseInt(req.params.id, 10);
            await this.suggestionService.deleteSuggestion(id);
            res.status(204).send();
        } catch (error) {
            console.error("Error deleting suggestion:", error);
            res.status(500).json({ error: "Error deleting suggestion" });
        }
    }

    getAllSuggestions = async (req: Request, res: Response): Promise<void> => {
        console.log('📋 GET /suggestions - Getting all suggestions');
        try {
            const { page, limit, onlyUnseenByAll } = req.query;

            // Parse pagination
            let pageNum = 1;
            let limitNum = 20;
            if (page && !isNaN(Number(page)) && Number(page) > 0) pageNum = Number(page);
            if (limit && !isNaN(Number(limit)) && Number(limit) > 0) limitNum = Math.min(Number(limit), 100);

            const filter = onlyUnseenByAll === 'true';

            const { suggestions, total } = await this.suggestionService.findAllSuggestions({ page: pageNum, limit: limitNum }, filter);
            console.log('✅ Suggestions obtained:', suggestions.length, 'of', total);
            res.json({ suggestions, total });
        } catch (error) {
            console.error('💥 Error getting suggestions:', error);
            res.status(500).json({ error: "Error getting suggestions" });
        }
    }

    // Method to mark as seen
    markAsSeen = async (req: Request, res: Response): Promise<void> => {
        try {
            const suggestionId = parseInt(req.params.id);
            const { sellerId, seen } = req.body;

            if (!sellerId || typeof seen !== 'boolean') {
                res.status(400).json({ error: "sellerId and seen are required" });
                return;
            }

            await this.suggestionService.markAsSeen(suggestionId, sellerId, seen);
            
            res.json({ message: 'Status updated correctly' });
        } catch (error) {
            console.error('Error marking as seen:', error);
            res.status(500).json({ error: 'Error updating status' });
        }
    }
}