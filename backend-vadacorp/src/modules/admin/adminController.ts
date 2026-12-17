import { Request, Response } from "express";

// Interface for the authenticated user
interface AuthUser {
    id: number;
    email: string;
    role: string;
}
import { AdminService } from "./adminService";
import { PrismaClient } from "@prisma/client";
import { DuplicateError } from "../../utils/duplicateError";

const prisma = new PrismaClient();

export class AdminController {
    constructor(private readonly adminService: AdminService) { }


    findAllAdmins = async (req: Request & { user?: AuthUser }, res: Response): Promise<void> => {
        try {
            const admins = await this.adminService.findAllAdmins();
            // Filter out the logged-in admin
            const loggedUserId = req.user?.id;
            const filteredAdmins = admins.filter((admin: { userId: number }) => admin.userId !== loggedUserId);
            res.json(filteredAdmins);
        } catch (error) {
            console.error("Error fetching admins:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    findAdminById = async (req: Request, res: Response): Promise<void> => {
        try {
            console.log("req.params:", req.params);

            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                res.status(400).json({ error: "Invalid ID" });
                return;
            }

            const admin = await this.adminService.findAdminById(id);
            if (admin) {
                res.json(admin);
            } else {
                res.status(404).json({ error: "Admi not found" });
            }
        } catch (error) {
            console.error("Error fetching admin by ID:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    createAdmin = async (req: Request, res: Response): Promise<void> => {
        try {
            const data = req.body;
            // Error validations
            if (!data.user) {
                res.status(400).json({ error: "Missing user data" });
                return;
            }
            if (!data.user.email || !data.user.password) {
                res.status(400).json({ error: "Email and password are required" });
                return;
            }
            if (!data.firstName || !data.lastName || !data.phone || !data.address) {
                res.status(400).json({ error: "All fields are required" });
                return;
            }

            const newAdmin = await this.adminService.createAdmin(data);
            res.status(201).json(newAdmin);
        } catch (error: any) {
            console.error("Error creating admin:", error);
            if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }
        }
    }

    updateAdmin = async (req: Request, res: Response): Promise<void> => {
        try {
            const adminId = parseInt(req.params.id);
            const data = req.body;

            const updatedAdmin = await this.adminService.updateAdmin(adminId, data);
            res.json(updatedAdmin);
    
        } catch (error) {
            console.error("Error updating admin:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    deleteAdmin = async (req: Request, res: Response): Promise<void> => {
        try {
            const adminId = parseInt(req.params.id);
            await this.adminService.deleteAdmin(adminId);
            res.status(204).send();
        } catch (error) {
            console.error("Error deleting admin:", error);
            const message = error instanceof Error ? error.message : "Error deleting admin";
            res.status(500).json({ message });
        }
    }

    findAllInactiveAdmins = async (req: Request, res: Response): Promise<void> => {
        try {
            const admins = await this.adminService.findAllInactiveAdmins();
            res.json(admins);
        } catch (error) {
            console.error("Error fetching inactive admins:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    reactivateAdmin = async (req: Request, res: Response): Promise<void> => {
        try {
            const adminId = parseInt(req.params.id);
            const admin = await this.adminService.reactivateAdmin(adminId);
            res.json(admin);
        } catch (error) {
            console.error("Error reactivating admin:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
}