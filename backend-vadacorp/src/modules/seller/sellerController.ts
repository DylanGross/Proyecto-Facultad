import { Request, Response } from "express";
import { SellerService } from "./sellerService";
import { DuplicateError } from "../../utils/duplicateError";

export class SellerController {
    constructor(private readonly sellerService: SellerService) { }

    findAllSellers = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellers = await this.sellerService.findAllSellers();
            res.json(sellers);
        } catch (error) {
            console.error("Error fetching sellers:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    findSellerById = async (req: Request, res: Response): Promise<void> => {
        try {
            console.log("req.params:", req.params);

            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
                res.status(400).json({ error: "Invalid ID" });
                return;
            }

            const seller = await this.sellerService.findSellerById(id);
            if (seller) {
                res.json(seller);
            } else {
                res.status(404).json({ error: "Seller not found" });
            }
        } catch (error) {
            console.error("Error fetching seller by ID:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    createSeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const data = req.body;
            if (!data.user) {
                res.status(400).json({ error: "User data is missing" });
                return;
            }

            const newSeller = await this.sellerService.createSeller(data);
            res.status(201).json(newSeller);
        } catch (error: any) {
            console.error("Error creating seller:", error);
            if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }

        }
    }

    updateSeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellerId = parseInt(req.params.id);
            const data = req.body;

            const updatedSeller = await this.sellerService.updateSeller(sellerId, data);
            res.json(updatedSeller);
        } catch (error: any) {
            console.error("Error updating seller:", error);
            if (error instanceof DuplicateError) {
                res.status(409).json({ error: error.message });
            } else {
                res.status(500).json({ error: "Internal Server Error" });
            }
        }
    }

    deleteSeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellerId = parseInt(req.params.id);
            await this.sellerService.deleteSeller(sellerId);
            res.status(204).send();
        } catch (error) {
            console.error("Error deleting seller:", error);
            const message = error instanceof Error ? error.message : "Error deleting seller";
            res.status(500).json({ message });
        }
    }

    findAllInactiveSellers = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellers = await this.sellerService.findAllInactiveSellers();
            res.json(sellers);
        } catch (error) {
            console.error("Error fetching inactive sellers:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }

    reactivateSeller = async (req: Request, res: Response): Promise<void> => {
        try {
            const sellerId = parseInt(req.params.id);
            const seller = await this.sellerService.reactivateSeller(sellerId);
            res.json(seller);
        } catch (error) {
            console.error("Error reactivating seller:", error);
            res.status(500).json({ error: "Internal Server Error" });
        }
    }
}