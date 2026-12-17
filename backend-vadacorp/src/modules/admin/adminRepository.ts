import { Prisma } from '@prisma/client';
import prisma from '../../lib/prismaClient';

type AdminCreateDTO = {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    userId: number;
};



export class AdminRepository {
    async findAllAdmins() {
        return await prisma.admin.findMany({
            where: { active: true },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true
                    }
                }
            }
        })
    }

    async findAllInactiveAdmins() {
        return await prisma.admin.findMany({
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
    async findAdminById(id: number) {
        return await prisma.admin.findFirst({
            where: { id, active: true },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true
                    }
                }
            }
        });
    }

    async findAdminByIdWithoutFilter(id: number) {
        return await prisma.admin.findFirst({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        email: true
                    }
                }
            }
        });
    }

    async createAdmin(data: AdminCreateDTO) {
        return await prisma.admin.create({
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

    async deleteAdmin(id: number) {
        return await prisma.admin.update({
            where: { id },
            data: { active: false }
        });
    }

    async updateAdmin(id: number, data: Prisma.AdminUpdateInput) {
        return await prisma.admin.update({
            where: { id },
            data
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




    //User: validate duplicate by email
    async findUserByEmail(email: string) {
        return await prisma.user.findUnique({
            where: { email }
        });
    }



    async findAdminByPhone(phone: string) {
        return await prisma.admin.findFirst({
            where: { phone }
        });
    }

    async reactivateAdmin(id: number) {
        return await prisma.admin.update({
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