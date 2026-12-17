import { SellerRepository } from './sellerRepository';
import type { Prisma } from '@prisma/client';

import bcrypt from "bcrypt";
import { DuplicateError } from "../../utils/duplicateError";

 
type SellerCreateDTO = {
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    user: Prisma.UserCreateInput;
};

export class SellerService {
    constructor(private readonly sellerRepository: SellerRepository) { }

    async findAllSellers() {
        return await this.sellerRepository.findAllSellers();
    }

    async findSellerById(id: number) {
        return await this.sellerRepository.findSellerById(id);
    }

    async createSeller(data: SellerCreateDTO) {
        //1) User creation
        const userData = data.user;
        const existing = await this.sellerRepository.findUserByEmail(userData.email);
        if (existing) {
            throw new DuplicateError("SELLER_DUPLICATE_EMAIL");
        }

        const existingSeller = await this.sellerRepository.findSellerByPhone(data.phone);
        if (existingSeller) {
            throw new DuplicateError("SELLER_DUPLICATE_PHONE");
        }
        userData.role = "seller";
        userData.password = await bcrypt.hash(userData.password, 10);
        const newUser = await this.sellerRepository.createUser(userData);
        
        //2) Seller creation
        const sellerData = {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            address: data.address,
            userId: newUser.id
        }

        return await this.sellerRepository.createSeller(sellerData);
    }

    async deleteSeller(id: number) {
        const seller = await this.sellerRepository.findSellerById(id);
        if (!seller) {
            throw new Error(`Seller with id ${id} not found`);
        }

        await this.sellerRepository.deleteSeller(id);
        await this.sellerRepository.deleteUser(seller.userId);
        return seller;
    }

    async updateSeller(id: number, data: Prisma.SellerUpdateInput & { email?: string; password?: string }) {
        const seller = await this.sellerRepository.findSellerById(id);
        if (!seller) throw new Error("Seller not found");

        // Validate duplicates before updating
        const existingEmail = data.email ? await this.sellerRepository.findUserByEmail(data.email) : null;
        const existingPhone = data.phone ? await this.sellerRepository.findSellerByPhone(data.phone as string) : null;
        
        if (existingEmail && existingEmail.id !== seller.userId) throw new DuplicateError("SELLER_DUPLICATE_EMAIL");
        if (existingPhone && existingPhone.id !== id) throw new DuplicateError("SELLER_DUPLICATE_PHONE");

        // Filter email and password before passing to repository
        const { email, password, ...sellerData } = data;
        const updatedSeller = await this.sellerRepository.updateSeller(id, sellerData);

        // Update user if email or password were sent
        if (email || password) {
            const userData: Prisma.UserUpdateInput = {};
            if (email) userData.email = email;
            if (password) userData.password = await bcrypt.hash(password, 10);
            await this.sellerRepository.updateUser(seller.userId, userData);
        }

        return updatedSeller;
    }

    async findAllInactiveSellers() {
        return await this.sellerRepository.findAllInactiveSellers();
    }

    async reactivateSeller(id: number) {
        const seller = await this.sellerRepository.findSellerByIdWithoutFilter(id);
        if (!seller) {
            throw new Error(`Seller with id ${id} not found`);
        }

        await this.sellerRepository.reactivateSeller(id);
        await this.sellerRepository.reactivateUser(seller.userId);
        return seller;
    }

}