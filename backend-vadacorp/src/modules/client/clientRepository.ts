import { Prisma } from "@prisma/client";
import prisma from "../../lib/prismaClient";

export class ClientRepository {

    async findAllClients(where?: any, pagination?: { page: number, limit: number }) {
        const skip = pagination ? (pagination.page - 1) * pagination.limit : 0;
        const take = pagination ? pagination.limit : undefined;
        
        
        let whereClause: any;
        if (where && 'active' in where) {
            if (where.active === undefined) {
                const { active, ...rest } = where;
                whereClause = rest;
            } else {
                whereClause = where;
            }
        } else {
            whereClause = { ...where, active: true };
        }
        
        return await prisma.client.findMany({
            where: whereClause,
            skip,
            take,
            orderBy: [
                { sellerId: 'asc' },
                { id: 'desc' }
            ],
            include: {
                seller: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                }
            }
        });
    }

    async countClients(where?: any) {
        let whereClause: any;
        if (where && 'active' in where) {
            if (where.active === undefined) {
                const { active, ...rest } = where;
                whereClause = rest;
            } else {
                whereClause = where;
            }
        } else {
            whereClause = { ...where, active: true };
        }
        
        return await prisma.client.count({
            where: whereClause
        });
    }

    async findClientById(id: number) {
        return await prisma.client.findFirst({
            where: { id, active: true }
        });
    }

    async findClientBySeller(id: number) {
        return await prisma.client.findMany({
            where: { sellerId: id, active: true }
        });
    }

    async findSellerById(id: number) {
        return await prisma.seller.findUnique({ where: { id } });
    }

    async createClient(data: Prisma.ClientCreateInput, sellerId: number) {
        return await prisma.client.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                address: data.address,
                province: data.province,
                city: data.city,
                latitude: data.latitude,
                longitude: data.longitude,
                email: data.email,
                workHours: data.workHours,
                businessName: data.businessName,
                code: data.code as number | null | undefined,
                seller: { connect: { id: sellerId } }
            }
        });
    }

    async findClientByEmail(email: string) {
        return await prisma.client.findUnique({
            where: { email }
        });
    }

    async findClientByPhone(phone: string) {
        return await prisma.client.findFirst({
            where: { phone }
        });
    }

    async updateClient(id: number, data: Prisma.ClientUpdateInput) {
        return await prisma.client.update({
            where: { id },
            data
        });
    }

    async deleteClient(id: number) {
        return await prisma.client.update({
            where: { id },
            data: { active: false }
        });
    }

    async findInactiveClients(sellerId?: number) {
        return await prisma.client.findMany({
            where: {
                active: false,
                ...(typeof sellerId === "number" ? { sellerId } : {})
            },
            include: {
                seller: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                }
            }
        });
    }

    async findInactiveClientsDuplicates(email?: string, phone?: string) {
        return await prisma.client.findMany({
            where: {
                active: false,
                OR: [
                    ...(email ? [{ email }] : []),
                    ...(phone ? [{ phone }] : [])
                ]
            },
            include: {
                seller: {
                    select: {
                        firstName: true,
                        lastName: true
                    }
                }
            }
        });
    }

    async reactivateClient(id: number) {
        return await prisma.client.update({
            where: { id },
            data: { active: true }
        });
    }
}
