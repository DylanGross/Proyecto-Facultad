import { AdminRepository } from './adminRepository';
import { Prisma } from '@prisma/client';
import bcrypt from "bcrypt";
import { DuplicateError } from "../../utils/duplicateError";



type AdminCreateDTO = {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    user: Prisma.UserCreateInput;
};



export class AdminService {
    constructor(private readonly adminRepository: AdminRepository) { }


    async findAllAdmins() {
        return await this.adminRepository.findAllAdmins();
    }

    async findAdminById(id: number) {
        return await this.adminRepository.findAdminById(id);
    }

    async createAdmin(data: AdminCreateDTO) {
        //1) User creation
        const userData = { ...data.user };

        const existente = await this.adminRepository.findUserByEmail(userData.email);
        const adminExistente = await this.adminRepository.findAdminByPhone(data.phone);

        if (existente) {
            throw new DuplicateError("Email is already registered");
        }
        if (adminExistente) {
            throw new DuplicateError("Phone number is already registered");
        }

        userData.role = "admin";
        userData.password = await bcrypt.hash(userData.password, 10);
        const newUser = await this.adminRepository.createUser(userData);

        //2) Admin creation
        const adminData = {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            address: data.address,
            userId: newUser.id
        };

        return await this.adminRepository.createAdmin(adminData);
    }

    async deleteAdmin(id: number) {
        const admin = await this.adminRepository.findAdminById(id);
        if (!admin) {
            throw new Error(`Admin with id ${id} not found`);
        }

        await this.adminRepository.deleteAdmin(id);
        await this.adminRepository.deleteUser(admin.userId);
        return admin;
    }

    async updateAdmin(id: number, data: Prisma.AdminUpdateInput & { email?: string; password?: string }) {
        // Filter email and password before passing to repository
        const { email, password, ...dataAdmin } = data;
        const updatedAdmin = await this.adminRepository.updateAdmin(id, dataAdmin);

        // Update user if email or password were sent
        if (email || password) {
            const admin = await this.adminRepository.findAdminById(id);
            if (admin) {
                const dataUser: Prisma.UserUpdateInput = {};
                if (email) dataUser.email = email;
                if (password) dataUser.password = await bcrypt.hash(password, 10);
                await this.adminRepository.updateUser(admin.userId, dataUser);
            }
        }

        return updatedAdmin;
    }


    async createUser(data: Prisma.UserCreateInput) {
        const userData = { ...data };
        userData.password = await bcrypt.hash(userData.password, 10);
        return await this.adminRepository.createUser(userData);
    }

    async findAllInactiveAdmins() {
        return await this.adminRepository.findAllInactiveAdmins();
    }

    async reactivateAdmin(id: number) {
        const admin = await this.adminRepository.findAdminByIdWithoutFilter(id);
        if (!admin) {
            throw new Error(`Admin with id ${id} not found`);
        }

        await this.adminRepository.reactivateAdmin(id);
        await this.adminRepository.reactivateUser(admin.userId);
        return admin;
    }

}
