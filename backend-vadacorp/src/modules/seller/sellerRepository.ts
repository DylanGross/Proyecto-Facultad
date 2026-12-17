import { Prisma } from '@prisma/client';
import prisma from '../../lib/prismaClient';


type SellerCreateDTO = {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    userId: number;
};

export class SellerRepository {

    async findAllSellers() {
        return await prisma.seller.findMany({
            where: { active: true },
            include: { user: true }
        })
    }
    
    async findAllInactiveSellers() {
        return await prisma.seller.findMany({
            where: { active: false },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                phone: true,
                address: true,
                active: true,
                user: {
                    select: {
                        id: true,
                        email: true
                    }
                }
            }
        })
    }
    
    async findSellerById(id: number) {
        return await prisma.seller.findFirst({
            where: { id, active: true },
            include: { user: true }
        });
    }

    async findSellerByIdWithoutFilter(id: number) {
        return await prisma.seller.findFirst({
            where: { id },
            include: { user: true }
        });
    }

    async createSeller(data: SellerCreateDTO) {
        return await prisma.seller.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                address: data.address,
                user: {
                    connect: { id: data.userId }
                }
            }
        });
    }

    async updateSeller(id: number, data: Prisma.SellerUpdateInput) {
        return await prisma.seller.update({
            where: { id },
            data
        });
    }

    async deleteSeller(id: number) {
        return await prisma.seller.update({
            where: { id },
            data: { active: false }
        });
    }
    
    // User: validate duplicate by email
    async findUserByEmail(email: string) {
        if (!email) throw new Error("Email is required");
        return await prisma.user.findUnique({
            where: { email }
        });
    }

    async findSellerByPhone(phone: string) {
        return await prisma.seller.findFirst({
            where: { phone }
        });
    }

    //user
    async createUser(data: Prisma.UserCreateInput) {
        return await prisma.user.create({ data });
    }

    async deleteUser(id: number) {
        return await prisma.user.update({
            where: { id },
            data: { active: false }
        });
    }

    async reactivateSeller(id: number) {
        return await prisma.seller.update({
            where: { id },
            data: { active: true }
        });
    }

    async reactivateUser(id: number) {
        return await prisma.user.update({
            where: { id },
            data: { active: true }
        });
    }

    async updateUser(id: number, data: Prisma.UserUpdateInput) {
        return await prisma.user.update({
            where: { id },
            data
        });
    }

}
