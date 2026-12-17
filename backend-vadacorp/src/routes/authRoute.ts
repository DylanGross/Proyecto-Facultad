import express from "express";
import { login } from "../modules/auth/authController";
import jwt from "jsonwebtoken";
import { authWithCookiesMiddleware } from "../middleware/middlewareAuth";
import { cookieConfig } from "../config/cookieConfig";
import prisma from "../lib/prismaClient";

const authRouter = express.Router();

authRouter.post("/login", login);

// Endpoint for logout - clears the cookie
authRouter.post("/logout", (req, res) => {
	res.clearCookie('token', cookieConfig);
	res.json({ message: "Session closed successfully" });
});

// Endpoint to get the logged-in user from the cookie
authRouter.get("/me", authWithCookiesMiddleware, async (req, res) => {
	const user = (req as any).user;
	
	if (!user) {
		return res.status(401).json({ user: null, error: "Not authenticated" });
	}
	
	try {
		let userData = { ...user };
		
		if (user.role === 'seller') {
			const seller = await prisma.seller.findUnique({ 
				where: { userId: user.id } 
			});
			userData.sellerId = seller ? seller.id : null;
			
		} else if (user.role === 'admin') {
			const admin = await prisma.admin.findUnique({ 
				where: { userId: user.id } 
			});
			userData.adminId = admin ? admin.id : null;
		}
		
		return res.json({ user: userData });
		
	} catch (e) {
		console.error('❌ Error in /me:', e);
		return res.status(500).json({ user: null, error: "Error getting user data" });
	}
});

export default authRouter;