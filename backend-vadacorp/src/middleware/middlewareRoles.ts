import { Request, Response, NextFunction } from "express";


export const middlewareRoles = (req: Request, res: Response, next: NextFunction): void => {
  const user = (req as any).user;
  if (!user) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  if (user.role !== 'admin') {
    res.status(403).json({ error: "Only administrators can perform this action" });
    return;
  }

  next();
};
