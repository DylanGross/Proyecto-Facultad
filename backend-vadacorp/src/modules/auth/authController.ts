import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { cookieConfig } from "../../config/cookieConfig";

const prisma = new PrismaClient();

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.active) {
        return res.status(401).json({ code: "AUTH_INVALID_CREDENTIALS" });
    }
   const valid = await bcrypt.compare(password, user.password);
    
    if (!valid) {
        return res.status(401).json({ code: "AUTH_INVALID_CREDENTIALS" });
    }
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET as string,
        { expiresIn: "1d" }
    );

    // Cookie expires at the same time as the JWT (1 day = 24 hours)
    res.cookie('token', token, cookieConfig);
    // We do not send the token in JSON since it is in the cookie
    res.json({ code: "LOGIN_SUCCESS" });
};