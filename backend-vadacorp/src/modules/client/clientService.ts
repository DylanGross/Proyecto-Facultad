import { ClientRepository } from "./clientRepository";
import { Prisma, Client } from "@prisma/client";
import { DuplicateError } from "../../utils/duplicateError";
import { geocodeGoogle } from '../../utils/geocoding';


export class ClientService {
    constructor(private readonly clientRepository: ClientRepository) { }

    async findAllClients(where?: any, paginacion?: { page: number, limit: number }) {
        const clients = await this.clientRepository.findAllClients(where, paginacion);
        const total = await this.clientRepository.countClients(where);
        return { clients, total };
    }

    async findClientById(id: number) {
        return await this.clientRepository.findClientById(id);
    }

    async findClientBySeller(sellerId: number) {
        const seller = await this.clientRepository.findSellerById(sellerId);
        if (!seller) throw new Error("Seller not found");
        return await this.clientRepository.findClientBySeller(sellerId);
    }

    async createClient(data: any, sellerId: number) {
        const seller = await this.clientRepository.findSellerById(sellerId);
        const existingPhone = await this.clientRepository.findClientByPhone(data.phone);
        const existingEmail = data.email ? await this.clientRepository.findClientByEmail(data.email) : null;

        if (!seller) throw new Error("Seller not found");
        if (existingPhone) {
            throw new DuplicateError(existingPhone.active ? "CLIENT_DUPLICATE_PHONE" : "CLIENT_INACTIVE_DUPLICATE_PHONE");
        }
        if (existingEmail) {
            throw new DuplicateError(existingEmail.active ? "CLIENT_DUPLICATE_EMAIL" : "CLIENT_INACTIVE_DUPLICATE_EMAIL");
        }

        // 🌍 Get coordinates using Google Maps
        let coordinates = null;
        if (data.address && data.city && data.province) {
            console.log(`🔍 Getting coordinates for: ${data.address}, ${data.city}, ${data.province}`);
            const fullAddress = `${data.address}, ${data.city}, ${data.province}, Argentina`;
            coordinates = await geocodeGoogle(fullAddress);

            if (coordinates) {
                console.log(`✅ Coordinates obtained: ${coordinates.latitude}, ${coordinates.longitude}`);
            } else {
                console.log('⚠️ Could not obtain coordinates, will save without them');
            }
        } else {
            console.log('⚠️ Missing address data to obtain coordinates');
        }

        const clientData: Prisma.ClientCreateInput = {
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone,
            email: data.email || null,
            address: data.address,
            province: data.province,
            city: data.city,
            latitude: coordinates?.latitude || null,
            longitude: coordinates?.longitude || null,
            workHours: data.workHours,
            businessName: data.businessName,
            code: data.code || null,
            seller: { connect: { id: sellerId } }
        };

        return await this.clientRepository.createClient(clientData, sellerId);
    }

    async updateClient(id: number, data: any) {
        const client = await this.clientRepository.findClientById(id);
        if (!client) throw new Error("Client not found"); 

        // Extract sellerId if it exists to handle it separately
        const { sellerId, ...restData } = data;

        // Validate duplicates before updating
        const existingEmail = restData.email ? await this.clientRepository.findClientByEmail(restData.email) : null;
        const existingPhone = restData.phone ? await this.clientRepository.findClientByPhone(restData.phone) : null;
        
        if (existingEmail && existingEmail.id !== id) throw new DuplicateError("CLIENT_DUPLICATE_EMAIL");
        if (existingPhone && existingPhone.id !== id) throw new DuplicateError("CLIENT_DUPLICATE_PHONE");

        // Check if address-related fields actually changed
        const addressChanged = (restData.address && restData.address !== client.address) ||
                              (restData.city && restData.city !== client.city) ||
                              (restData.province && restData.province !== client.province);

        // If the address changed, recalculate coordinates
        let coordinates = null;
        if (addressChanged) {
            const address = restData.address || client.address;
            const city = restData.city || client.city;
            const province = restData.province || client.province;
            const fullAddress = `${address}, ${city}, ${province}, Argentina`;
            console.log(`🔍 Updating coordinates for: ${fullAddress}`);

            coordinates = await geocodeGoogle(fullAddress);
             if (coordinates) {
                console.log(`✅ Coordinates obtained: ${coordinates.latitude}, ${coordinates.longitude}`);
            } else {
                console.log('⚠️ Could not obtain coordinates, will save without them');
            }
        }

        const updateData: Prisma.ClientUpdateInput = {
            ...restData,
            ...(coordinates && {
                latitude: coordinates.latitude,
                longitude: coordinates.longitude
            }),
            ...(sellerId !== undefined && {
                seller: {
                    connect: { id: sellerId }
                }
            })
        };

        return await this.clientRepository.updateClient(id, updateData);
    }

    async deleteClient(id: number) {
        const client = await this.clientRepository.findClientById(id);
        if (!client) {
            throw new Error(`Client with id ${id} not found`);
        }
        
        if (!client.active) {
            throw new Error(`Client with id ${id} is already inactive`);
        }

        await this.clientRepository.deleteClient(id);
        return client;
    }

    async findInactiveClients(sellerId?: number) {
        return await this.clientRepository.findInactiveClients(sellerId);
    }

    async findInactiveClientsDuplicates(email?: string, phone?: string) {
        if (!email && !phone) {
            return [];
        }
        return await this.clientRepository.findInactiveClientsDuplicates(email, phone);
    }

    async reactivateClient(id: number, data: any) {
        const client = await this.clientRepository.findClientById(id);
        if (!client) {
            // Check if it exists but is inactive
            const inactiveClients = await this.clientRepository.findInactiveClients();
            const found = inactiveClients.find((c: Client) => c.id === id);
            if (!found) {
                throw new Error("Client not found");
            }
        }

        // Check if the new data generates duplicates with active clients
        if (data.email) {
            const existingEmail = await this.clientRepository.findClientByEmail(data.email);
            if (existingEmail && existingEmail.id !== id) {
                throw new DuplicateError("CLIENT_DUPLICATE_EMAIL");
            }
        }
        if (data.phone) {
            const existingPhone = await this.clientRepository.findClientByPhone(data.phone);
            if (existingPhone && existingPhone.id !== id) {
                throw new DuplicateError("CLIENT_DUPLICATE_PHONE");
            }
        }

        // Update data and reactivate
        const updateData: Prisma.ClientUpdateInput = {
            ...data,
            active: true
        };

        return await this.clientRepository.updateClient(id, updateData);
    }
}
