import express from "express";
import { ClientRepository } from "../modules/client/clientRepository";
import { ClientService } from "../modules/client/clientService";
import { ClientController } from "../modules/client/clientController";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";


const clientRouter = express.Router();

const repo = new ClientRepository();
const service = new ClientService(repo);
const controller = new ClientController(service);



// Get all clients
clientRouter.get("/", authWithCookiesMiddleware, controller.findAllClients);

// Check for duplicate inactive clients (must go before /inactives)
clientRouter.get('/inactives/duplicates', authWithCookiesMiddleware, controller.findInactiveClientsDuplicates );

// Get inactive clients
clientRouter.get('/inactives', authWithCookiesMiddleware, controller.findInactiveClients);

// Get clients by seller (must go before /:id)
clientRouter.get("/seller/:sellerId", authWithCookiesMiddleware, controller.findClientBySeller);

// Reactivate client (must go before GET routes with :id)
clientRouter.patch('/:id/reactivate', authWithCookiesMiddleware, controller.reactivateClient);

// Get client by ID
clientRouter.get("/:id", authWithCookiesMiddleware, controller.findClientById);

// Create client
clientRouter.post("/", authWithCookiesMiddleware, controller.createClient);

// Update client
clientRouter.put("/:id", authWithCookiesMiddleware, controller.updateClient);

// Delete client
clientRouter.delete("/:id", authWithCookiesMiddleware, controller.deleteClient);



export default clientRouter;