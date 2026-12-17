import { SuggestionRepository } from "./suggestionRepository";

export class SuggestionService {
    constructor(private readonly suggestionRepository: SuggestionRepository) {}

    async createSuggestionWithAssignment(message: string, adminId: number, sellerIds: number[]) {
        console.log('Creating suggestion with:', { message, adminId, sellerIds });
        
        const suggestion = await this.suggestionRepository.createSuggestion({ 
            message, 
            adminId 
        });
        
        if (sellerIds && sellerIds.length > 0) {
            await this.suggestionRepository.assignSuggestionToSellers(suggestion.id, sellerIds);
        }
        
        return suggestion;
    }

    async findSuggestionsBySeller(sellerId: number, pagination?: { page: number; limit: number }, onlyUnseen?: boolean) {
        const suggestions = await this.suggestionRepository.findSuggestionsBySeller(sellerId, pagination, onlyUnseen);
        const total = await this.suggestionRepository.countSuggestionsBySeller(sellerId, onlyUnseen);
        return { suggestions, total };
    }

    async findAllSuggestions(pagination?: { page: number; limit: number }, onlyUnseenByAll?: boolean) {
        const suggestions = await this.suggestionRepository.findAllSuggestions(pagination, onlyUnseenByAll);
        const total = await this.suggestionRepository.countSuggestions(onlyUnseenByAll);
        return { suggestions, total };
    }

    async updateSuggestion(id: number, data: { message?: string, all?: boolean, sellers?: number[] }) {
        // First update basic suggestion data
        const suggestion = await this.suggestionRepository.updateSuggestion(id, { 
            message: data.message
        });
        
        // If sellers were provided, update assignments
        if (data.sellers !== undefined) {
            console.log('🔄 Updating assignments:', { all: data.all, sellers: data.sellers });
            
            // Delete existing assignments
            await this.suggestionRepository.deleteSellerAssignments(id);
            
            // Create new assignments according to case:
            if (data.all === true) {
                // If "all", assign to all active sellers
                const allSellers = await this.suggestionRepository.getAllActiveSellers();
                const sellerIds = allSellers.map((v: { id: number }) => v.id);
                console.log('📋 Assigning to all sellers:', sellerIds);
                await this.suggestionRepository.assignSuggestionToSellers(id, sellerIds);
            } else if (data.sellers && data.sellers.length > 0) {
                // If not "all" and there are specific sellers, assign only to those
                console.log('👥 Assigning to specific sellers:', data.sellers);
                await this.suggestionRepository.assignSuggestionToSellers(id, data.sellers);
            }
            // If not "all" and no sellers, don't assign to anyone (remains without assignments)
        }
        
        return suggestion;
    }

    async deleteSuggestion(id: number) {
        return await this.suggestionRepository.deleteSuggestion(id);
    }

    // Method to mark as seen
    async markAsSeen(suggestionId: number, sellerId: number, seen: boolean) {
        return await this.suggestionRepository.markAsSeen(suggestionId, sellerId, seen);
    }
}