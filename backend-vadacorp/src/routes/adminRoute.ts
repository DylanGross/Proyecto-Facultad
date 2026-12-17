import express from "express";
import { AdminRepository } from "../modules/admin/adminRepository";
import { AdminService } from "../modules/admin/adminService";
import { AdminController } from "../modules/admin/adminController";
import { middlewareRoles } from "../middleware/middlewareRoles";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";



const adminRouter = express.Router();

const repo = new AdminRepository();
const service = new AdminService(repo);
const controller = new AdminController(service);

// All admin routes require being logged in AND being an admin
// All admin routes are temporarily disabled.
// adminRouter.get("/", authWithCookiesMiddleware, middlewareRoles, controller.findAllAdmins);
// GET inactive admins: only administrators
// adminRouter.get("/inactives", authWithCookiesMiddleware, middlewareRoles, controller.findAllInactiveAdmins);
// PATCH reactivate admin: only administrators
// adminRouter.patch("/:id/reactivate", authWithCookiesMiddleware, middlewareRoles, controller.reactivateAdmin);
//adminRouter.get("/:id", authWithCookiesMiddleware, middlewareRoles, controller.findAdminById);
// adminRouter.get("/:id", authWithCookiesMiddleware, middlewareRoles, controller.findAdminById);
// adminRouter.post("/", authWithCookiesMiddleware, middlewareRoles, controller.createAdmin);
// adminRouter.put("/:id", authWithCookiesMiddleware, middlewareRoles, controller.updateAdmin);
// adminRouter.delete("/:id", authWithCookiesMiddleware, middlewareRoles, controller.deleteAdmin);

export default adminRouter;