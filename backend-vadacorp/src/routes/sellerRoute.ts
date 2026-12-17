import express from "express";
import { SellerRepository } from "../modules/seller/sellerRepository";
import { SellerService } from "../modules/seller/sellerService";
import { SellerController } from "../modules/seller/sellerController";
import { middlewareRoles } from "../middleware/middlewareRoles";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";



const sellerRouter = express.Router();

const sellerRepository = new SellerRepository();
const sellerService = new SellerService(sellerRepository);
const sellerController = new SellerController(sellerService);

// GET all sellers: any authenticated user can view
sellerRouter.get("/", authWithCookiesMiddleware, sellerController.findAllSellers);
// GET inactive sellers: admin only
sellerRouter.get("/inactive", authWithCookiesMiddleware, middlewareRoles, sellerController.findAllInactiveSellers);
// PATCH reactivate seller: admin only
sellerRouter.patch("/:id/reactivate", authWithCookiesMiddleware, middlewareRoles, sellerController.reactivateSeller);
// GET specific seller: any authenticated user can view
sellerRouter.get("/:id", authWithCookiesMiddleware, sellerController.findSellerById);
// POST/PUT/DELETE: admin only
sellerRouter.post("/", authWithCookiesMiddleware, middlewareRoles, sellerController.createSeller);
sellerRouter.put("/:id", authWithCookiesMiddleware, middlewareRoles, sellerController.updateSeller);
sellerRouter.delete("/:id", authWithCookiesMiddleware, middlewareRoles, sellerController.deleteSeller);

export default sellerRouter;