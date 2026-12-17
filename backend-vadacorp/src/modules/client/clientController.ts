import { Request, Response } from "express";
import { ClientService } from "./clientService";
import { DuplicateError } from "../../utils/duplicateError";
import { Prisma } from "@prisma/client";

export class ClientController {
    constructor(private readonly clientService: ClientService) { }

    findAllClients = async (req: Request, res: Response): Promise<void> => {
        try {
            const { sellerId, workHours, province, city, status, page, limit, search } = req.query;
            const where: Prisma.ClientWhereInput = {};
            
            if (sellerId) {
                if (Array.isArray(sellerId)) {
                    const ids = sellerId.map(id => Number(id)).filter(id => !isNaN(id));
                    if (ids.length > 0) {
                        where.sellerId = { in: ids }; 
                    }
                } else if (!isNaN(Number(sellerId))) {
                   
                    where.sellerId = Number(sellerId);
                }
            }
            
            if (typeof workHours === "string" && workHours.trim() !== "") where.workHours = workHours;
            if (typeof province === "string" && province.trim() !== "") where.province = province;
            if (typeof city === "string" && city.trim() !== "") where.city = city;
            
            if (typeof status === "string" && status.trim() !== "") {
                if (status === "actives") {
                    where.active = true;
                } else if (status === "inactives") {
                    where.active = false;
                } else if (status === "all") {
                    where.active = undefined;
                }
            }

            if (typeof search === "string" && search.trim() !== "") {
                const terms = search.trim().split(/\s+/);
                where.AND = terms.map(term => ({
                    OR: [
                        { firstName: { contains: term, mode: 'insensitive' } },
                        { lastName: { contains: term, mode: 'insensitive' } },
                        { businessName: { contains: term, mode: 'insensitive' } },
                        ...(!isNaN(Number(term)) ? [{ code: Number(term) }] : []),
                    ]
                }));
            }

            // Parse and validate pagination
            // PageNum and LimitNum are used if no value is provided in the query
            let pageNum = 1;
            let limitNum = 20;
            if (page && !isNaN(Number(page)) && Number(page) > 0) pageNum = Number(page);
            if (limit && !isNaN(Number(limit)) && Number(limit) > 0) limitNum = Math.min(Number(limit), 100); 

            const { clients, total } = await this.clientService.findAllClients(where, { page: pageNum, limit: limitNum });
            res.json({ clients, total });
        } catch (error) {
            console.error("Error fetching clients:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    findClientById = async (req: Request, res: Response): Promise<void> => {
        try {
            console.log("req.params:", req.params);

            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                res.status(400).json({ error: "Invalid ID" });
                return;
            }

            const client = await this.clientService.findClientById(id);
            if (client) {
                res.json(client);
            } else {
                res.status(404).json({ error: "Client not found" });
            }
        } catch (error) {
            console.error("Error fetching client by ID:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    findClientBySeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellerId = parseInt(req.params.sellerId, 10);
            if (isNaN(sellerId)) {
                res.status(400).json({ error: "Invalid seller ID" });
                return;
            }

            const clients = await this.clientService.findClientBySeller(sellerId);
            res.json(clients);
        } catch (error) {
            console.error("Error fetching clients by seller:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    createClient = async (req: Request, res: Response): Promise<void> => {
        try {
            const data = req.body;

            // Validate required fields
            const requiredFields = ['firstName', 'lastName', 'phone', 'address', 'province', 'city', 'workHours', 'businessName', 'sellerId'];
            const missingFields = requiredFields.filter(field => !data[field]);

            if (missingFields.length > 0) {
                res.status(400).json({
                    error: `Missing required fields: ${missingFields.join(', ')}`
                });
                return;
            }

            const newClient = await this.clientService.createClient(data, data.sellerId);
            res.status(201).json(newClient);
        } catch (error: any) {
            console.error("Error creating client:", error);
            if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }

        }
    }

    updateClient = async (req: Request, res: Response): Promise<void> => {
        try {
            const clientId = parseInt(req.params.id);
            const data = req.body;

            if (isNaN(clientId)) {
                res.status(400).json({ error: "Invalid ID" });
                return;
            }

            const updatedClient = await this.clientService.updateClient(clientId, data);
            res.json(updatedClient);
        } catch (error: any) {
            console.error("Error updating client:", error);
            if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else if (error.message === "Client not found") {
                res.status(404).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }
        }
    }


    deleteClient = async (req: Request, res: Response): Promise<void> => {
        try {
            const clientId = parseInt(req.params.id);
            await this.clientService.deleteClient(clientId);
            res.status(204).send();
        } catch (error) {
            console.error("Error deleting client:", error);
            const message = error instanceof Error ? error.message : "Error deleting client";
            
            if (message.includes('not found') || message.includes('already inactive')) {
                res.status(404).json({ message });
            } else {
                res.status(500).json({ message: "Internal server error" });
            }
        }
    }

    findInactiveClients = async (req: Request, res: Response): Promise<void> => {
        try {
            const { sellerId } = req.query;
            let parsedSellerId: number | undefined;

            if (Array.isArray(sellerId)) {
                const [first] = sellerId;
                if (first) {
                    const parsed = Number(first);
                    if (Number.isNaN(parsed)) {
                        res.status(400).json({ error: "Invalid seller ID" });
                        return;
                    }
                    parsedSellerId = parsed;
                }
            } else if (typeof sellerId === "string" && sellerId.trim() !== "") {
                const parsed = Number(sellerId);
                if (Number.isNaN(parsed)) {
                    res.status(400).json({ error: "Invalid seller ID" });
                    return;
                }
                parsedSellerId = parsed;
            }

            const clients = await this.clientService.findInactiveClients(parsedSellerId);
            res.json(clients);
        } catch (error) {
            console.error("Error fetching inactive clients:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    findInactiveClientsDuplicates = async (req: Request, res: Response): Promise<void> => {
        try {
            const { email, phone } = req.query;

            const emailStr = typeof email === "string" ? email : undefined;
            const phoneStr = typeof phone === "string" ? phone : undefined;

            const clients = await this.clientService.findInactiveClientsDuplicates(emailStr, phoneStr);
            res.json(clients);
        } catch (error) {
            console.error("Error fetching duplicate inactive clients:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    reactivateClient = async (req: Request, res: Response): Promise<void> => {
        try {
            const clientId = parseInt(req.params.id);
            const data = req.body;

            if (isNaN(clientId)) {
                res.status(400).json({ error: "Invalid ID" });
                return;
            }

            const reactivatedClient = await this.clientService.reactivateClient(clientId, data);
            res.json(reactivatedClient);
        } catch (error: any) {
            console.error("Error reactivating client:", error);
            if (error.message === "Client not found") {
                res.status(404).json({ error: error.message });
            } else if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }
        }
    }
}