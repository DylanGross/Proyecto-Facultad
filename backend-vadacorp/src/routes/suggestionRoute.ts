import { Router } from "express";
import { SuggestionRepository } from "../modules/suggestion/suggestionRepository";
import { SuggestionService } from "../modules/suggestion/suggestionService";
import { SuggestionController } from "../modules/suggestion/suggestionController";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";

const suggestionRouter = Router();

const suggestionRepository = new SuggestionRepository();
const suggestionService = new SuggestionService(suggestionRepository);
const suggestionController = new SuggestionController(suggestionService);

// All suggestion routes require authentication
suggestionRouter.post("/", authWithCookiesMiddleware, suggestionController.createSuggestion);
suggestionRouter.get("/", authWithCookiesMiddleware, suggestionController.getAllSuggestions);
suggestionRouter.get("/seller/:sellerId", authWithCookiesMiddleware, suggestionController.getSuggestionsBySeller);
suggestionRouter.put("/:id", authWithCookiesMiddleware, suggestionController.updateSuggestion);
suggestionRouter.delete("/:id", authWithCookiesMiddleware, suggestionController.deleteSuggestion);
suggestionRouter.patch("/:id/mark-seen", authWithCookiesMiddleware, suggestionController.markAsSeen);

export default suggestionRouter;