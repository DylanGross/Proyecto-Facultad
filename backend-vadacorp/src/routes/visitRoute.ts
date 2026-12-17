import express from "express";
import { VisitRepository } from "../modules/visit/visitRepository";
import { VisitService } from "../modules/visit/visitService";
import { VisitController } from "../modules/visit/visitController";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";

const visitRouter = express.Router();

const repo = new VisitRepository();
const service = new VisitService(repo);
const controller = new VisitController(service);

// All visit routes require authentication
// Create visit
visitRouter.post("/", authWithCookiesMiddleware, controller.createVisit);

// Get all visits
visitRouter.get("/", authWithCookiesMiddleware, controller.getAllVisits);

// Get visits by seller
visitRouter.get("/seller/:sellerId", authWithCookiesMiddleware, controller.getVisitsBySeller);

//Get visit stats
visitRouter.get("/stats", authWithCookiesMiddleware, controller.getVisitStats);

// Update visit
visitRouter.put("/:id", authWithCookiesMiddleware, controller.updateVisit);

// Delete visit
visitRouter.delete("/:id", authWithCookiesMiddleware, controller.deleteVisit);

// Complete visit
visitRouter.patch("/complete/:id", authWithCookiesMiddleware, controller.completeVisit);

// Update visit schedule
visitRouter.patch("/schedule/:id", authWithCookiesMiddleware, controller.updateVisitSchedule);

export default visitRouter;