import prisma from "../../lib/prismaClient";

export class SuggestionRepository {
    async createSuggestion(data: { message: string, adminId: number, date?: Date }) {
        return await prisma.suggestion.create({
            data: {
                message: data.message,
                adminId: data.adminId,
                date: data.date || new Date(),
            }
        });
    }

    async assignSuggestionToSellers(suggestionId: number, sellerIds: number[]) {
        console.log('🔗 Assigning suggestion:', suggestionId, 'to sellers:', sellerIds);
        
        // Verify that sellers exist
        const existingSellers = await prisma.seller.findMany({
            where: {
                id: { in: sellerIds },
                active: true 
            },
            select: { id: true, firstName: true }
        });
        
        console.log('👥 Sellers found:', existingSellers);
        
        const assignments = sellerIds.map(sellerId => ({
            suggestionId,
            sellerId
            // seen already has default value false in schema
        }));

        console.log('📋 Assignments to create:', assignments);

        const result = await prisma.sellerSuggestion.createMany({
            data: assignments
        });
        
        console.log('✅ Assignments created - count:', result.count);
        
        // Verify they were created correctly
        const createdAssignments = await prisma.sellerSuggestion.findMany({
            where: { suggestionId },
            include: {
                seller: {
                    select: { id: true, firstName: true }
                }
            }
        });
        
        console.log('🔍 Assignments verified in DB:', createdAssignments);
        
        return result;
    }

    async findSuggestionsBySeller(sellerId: number, pagination?: { page: number; limit: number }, onlyUnseen?: boolean) {
        // Calculate skip and take for pagination
        const skip = pagination ? (pagination.page - 1) * pagination.limit : 0;
        const take = pagination ? pagination.limit : undefined;

        // Build where for unseen filter
        const whereSellers: {
            sellerId: number;
            seen?: boolean;
        } = {
            sellerId: sellerId
        };
        
        // If onlyUnseen is true, add filter for seen = false
        if (onlyUnseen) {
            whereSellers.seen = false;
        }

        const suggestions = await prisma.suggestion.findMany({
            where: {
                sellers: {
                    some: whereSellers
                }
            },
            skip,
            take,
            include: {
                admin: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                },
                sellers: {
                    where: {
                        sellerId: sellerId
                    },
                    select: {
                        seen: true,
                        seenAt: true,
                        seller: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                date: 'desc'
            }
        });

        // Format results for frontend
        return suggestions.map(s => ({
            id: s.id,
            message: s.message,
            date: s.date.toISOString(),
            admin: s.admin,
            // Important: use the seen field from the specific relation
            seen: s.sellers[0]?.seen || false,
            seenAt: s.sellers[0]?.seenAt?.toISOString(),
            sellers: s.sellers.map((v) => ({
                id: v.seller.id,
                firstName: v.seller.firstName,
                lastName: v.seller.lastName,
                seen: v.seen
            }))
        }));
    }

    async countSuggestionsBySeller(sellerId: number, onlyUnseen?: boolean) {
        // Build where for unseen filter
        const whereSellers: {
            sellerId: number;
            seen?: boolean;
        } = {
            sellerId: sellerId
        };
        
        if (onlyUnseen) {
            whereSellers.seen = false;
        }

        return await prisma.suggestion.count({
            where: {
                sellers: {
                    some: whereSellers
                }
            }
        });
    }

    async findAllSuggestions(pagination?: { page: number; limit: number }, onlyUnseenByAll?: boolean) {
        // First get the total of active sellers
        const totalActiveSellers = await prisma.seller.count({
            where: { active: true }
        });

        console.log('📊 Total active sellers in system:', totalActiveSellers);

        // Calculate skip and take for pagination
        const skip = pagination ? (pagination.page - 1) * pagination.limit : 0;
        const take = pagination ? pagination.limit : undefined;

        // Build where with filter if necessary
        const where: {
            sellers?: {
                some: {
                    seen: boolean;
                };
            };
        } = {};

        // If onlyUnseenByAll is true, add filter to bring only those with at least one seller who hasn't seen it
        if (onlyUnseenByAll) {
            where.sellers = {
                some: {
                    seen: false
                }
            };
        }

        const suggestions = await prisma.suggestion.findMany({
            where,
            include: {
                admin: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                },
                sellers: {
                    select: {
                        seen: true,
                        seller: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                date: 'desc'
            },
            skip,
            take
        });

        // Format for admin frontend
        const result = suggestions.map(s => {
            const formatted = {
                id: s.id,
                message: s.message,
                date: s.date.toISOString(),
                admin: s.admin,
                seenCount: s.sellers.filter(v => v.seen).length,
                totalSellers: s.sellers.length,
                sellers: s.sellers.map(v => ({
                    id: v.seller.id,
                    firstName: v.seller.firstName,
                    lastName: v.seller.lastName || '',
                    seen: v.seen
                })),
                // A suggestion is "for all" only if:
                // 1. There's more than 1 seller in total AND
                // 2. ALL active sellers are assigned
                all: totalActiveSellers > 1 && s.sellers.length === totalActiveSellers
            };
            
            console.log(`📊 Suggestion ${s.id}: ${s.sellers.length} sellers assigned of ${totalActiveSellers} total (all: ${formatted.all})`);
            
            return formatted;
        });

        return result;
    }

    async countSuggestions(onlyUnseenByAll?: boolean) {
        // Build where with filter if necessary
        const where: {
            sellers?: {
                some: {
                    seen: boolean;
                };
            };
        } = {};

        // If onlyUnseenByAll is true, add filter
        if (onlyUnseenByAll) {
            where.sellers = {
                some: {
                    seen: false
                }
            };
        }

        return await prisma.suggestion.count({
            where
        });
    }

    async updateSuggestion(id: number, data: { message?: string }) {
        return await prisma.suggestion.update({
            where: { id },
            data
        });
    }

    async deleteSuggestion(id: number) {
        // First delete all seller assignments
        await prisma.sellerSuggestion.deleteMany({
            where: {
                suggestionId: id
            }
        });
        
        // Then delete the suggestion
        return await prisma.suggestion.delete({
            where: { id }
        });
    }

    // Method to delete seller assignments
    async deleteSellerAssignments(suggestionId: number) {
        console.log('🗑️ Deleting existing assignments for suggestion:', suggestionId);
        
        // First see what assignments exist
        const existingAssignments = await prisma.sellerSuggestion.findMany({
            where: { suggestionId },
            include: {
                seller: { select: { id: true, firstName: true } }
            }
        });
        
        console.log('📋 Existing assignments:', existingAssignments);
        
        const result = await prisma.sellerSuggestion.deleteMany({
            where: {
                suggestionId: suggestionId
            }
        });
        
        console.log('✅ Assignments deleted - count:', result.count);
        return result;
    }

    // Method to get all active sellers
    async getAllActiveSellers() {
        return await prisma.seller.findMany({
            where: { active: true },
            select: { id: true }
        });
    }

    // Method to mark as seen
    async markAsSeen(suggestionId: number, sellerId: number, seen: boolean) {
        try {
            const result = await prisma.sellerSuggestion.updateMany({
                where: {
                    sellerId: sellerId,
                    suggestionId: suggestionId
                },
                data: {
                    seen: seen,
                    seenAt: seen ? new Date() : null
                }
            });

            if (result.count === 0) {
                throw new Error('Seller-suggestion relation not found');
            }

            return result;
        } catch (error) {
            console.error('Error in markAsSeen:', error);
            throw error;
        }
    }
}