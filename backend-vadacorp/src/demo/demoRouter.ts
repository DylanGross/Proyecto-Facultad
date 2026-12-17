// [DEMO TEMPORAL] API de ejemplo sin acceso a Prisma ni a servicios externos.
import { Router, Request, Response } from "express";

const today = new Date().toISOString().slice(0, 10);

const sellers = [
  { id: 1, firstName: "Lucía", lastName: "Morales", phone: "341-555-0101", address: "Rosario", active: true, userId: 2, user: { email: "vendedor@demo.local" } },
  { id: 2, firstName: "Mateo", lastName: "Ríos", phone: "341-555-0102", address: "Funes", active: true, userId: 3, user: { email: "mateo@demo.local" } },
];

const clients = [
  { id: 1, firstName: "Elena", lastName: "García", phone: "341-555-0201", email: "elena@example.test", address: "Córdoba 1200", province: "Santa Fe", city: "Rosario", latitude: -32.9468, longitude: -60.6393, workHours: "09:00 - 17:00", businessName: "Almacén Central", code: 1001, sellerId: 1, active: true, seller: sellers[0] },
  { id: 2, firstName: "Tomás", lastName: "Pérez", phone: "341-555-0202", email: "tomas@example.test", address: "San Martín 450", province: "Santa Fe", city: "Funes", latitude: -32.9157, longitude: -60.8133, workHours: "08:30 - 16:30", businessName: "Mercado del Parque", code: 1002, sellerId: 1, active: true, seller: sellers[0] },
  { id: 3, firstName: "Sofía", lastName: "López", phone: "342-555-0203", email: "sofia@example.test", address: "Belgrano 88", province: "Santa Fe", city: "Santa Fe", latitude: -31.6333, longitude: -60.7000, workHours: "10:00 - 18:00", businessName: "Distribuidora Norte", code: 1003, sellerId: 2, active: true, seller: sellers[1] },
];

const visits = [
  { id: 1, date: today, time: "09:30", endTime: "10:00", address: clients[0].address, comment: "Revisar reposición semanal", classification: "Venta", status: false, sellerId: 1, clientId: 1, active: true, client: clients[0], seller: sellers[0] },
  { id: 2, date: today, time: "11:00", endTime: "11:30", address: clients[1].address, comment: "Presentar catálogo", classification: "Prospecto", status: false, sellerId: 1, clientId: 2, active: true, client: clients[1], seller: sellers[0] },
  { id: 3, date: today, time: "14:00", endTime: "14:30", address: clients[2].address, comment: "Entrega confirmada", classification: "Venta", status: true, sellerId: 2, clientId: 3, active: true, client: clients[2], seller: sellers[1] },
];

const admins = [
  { id: 1, firstName: "Alex", lastName: "Demo", phone: "341-555-0001", address: "Rosario", active: true, userId: 1, user: { email: "admin@demo.local" } },
];

const suggestions = [
  { id: 1, message: "Priorizar el seguimiento de clientes nuevos esta semana.", date: new Date().toISOString(), adminId: 1, sellerIds: [1, 2], seen: false, seenCount: 0, sellers: sellers.map(({ id, firstName, lastName }) => ({ id, firstName, lastName })), all: true },
];

const demoUser = (role: "admin" | "seller") => role === "seller"
  ? { id: 2, email: "vendedor@demo.local", role, sellerId: 1 }
  : { id: 1, email: "admin@demo.local", role, adminId: 1 };

const router = Router();

router.use((req: Request, res: Response) => {
  const { method, path } = req;
  const body = req.body ?? {};

  if (path === "/" && method === "GET") return res.json({ message: "API demo disponible", demo: true });
  if (path === "/login" && method === "POST") {
    const email = String(body.email ?? "").toLowerCase();
    const role = email === "vendedor@demo.local" ? "seller" : "admin";
    if (!["admin@demo.local", "vendedor@demo.local"].includes(email) || body.password !== "demo123") {
      return res.status(401).json({ code: "AUTH_INVALID_CREDENTIALS" });
    }
    res.cookie("demoUser", role, { httpOnly: true, sameSite: "lax", path: "/" });
    return res.json({ code: "LOGIN_SUCCESS" });
  }
  if (path === "/logout" && method === "POST") {
    res.clearCookie("demoUser", { path: "/" });
    return res.json({ message: "Session closed successfully" });
  }
  if (path === "/me" && method === "GET") {
    const role = req.cookies?.demoUser === "seller" ? "seller" : "admin";
    return res.json({ user: demoUser(role) });
  }

  if (path === "/clients" && method === "GET") {
    const term = String(req.query.search ?? "").toLowerCase();
    const sellerId = Number(req.query.sellerId);
    const result = clients.filter((client) =>
      (!Number.isFinite(sellerId) || !req.query.sellerId || client.sellerId === sellerId) &&
      (!term || `${client.firstName} ${client.lastName} ${client.businessName}`.toLowerCase().includes(term))
    );
    return res.json({ clients: result, total: result.length });
  }
  if (path === "/clients/inactives" && method === "GET") return res.json([]);
  if (path === "/clients/inactives/duplicates" && method === "GET") return res.json([]);
  if (path.startsWith("/clients/seller/") && method === "GET") {
    const sellerId = Number(path.split("/").slice(-1)[0]);
    return res.json(clients.filter((client) => client.sellerId === sellerId));
  }
  if (path.startsWith("/clients/") && method === "GET") {
    const client = clients.find((item) => item.id === Number(path.split("/").slice(-1)[0]));
    return client ? res.json(client) : res.status(404).json({ error: "Client not found" });
  }
  if (path === "/clients" && method === "POST") return res.status(201).json({ id: 99, ...body });

  if ((path === "/sellers" || path === "/sellers/inactive") && method === "GET") {
    return res.json(path.endsWith("inactive") ? [] : sellers);
  }
  if (path.startsWith("/sellers/") && method === "GET") {
    const seller = sellers.find((item) => item.id === Number(path.split("/").slice(-1)[0]));
    return seller ? res.json(seller) : res.status(404).json({ error: "Seller not found" });
  }
  if (path === "/admins" && method === "GET") return res.json(admins);
  if (path === "/admins/inactivos" && method === "GET") return res.json([]);

  if (path === "/visits/stats" && method === "GET") {
    return res.json({
      byClassification: [{ classification: "Venta", count: 2 }, { classification: "Prospecto", count: 1 }],
      byStatus: { completed: 1, pending: 2 },
      bySeller: [{ sellerId: 1, sellerName: "Lucía Morales", count: 2 }, { sellerId: 2, sellerName: "Mateo Ríos", count: 1 }],
    });
  }
  if (path === "/visits" && method === "GET") return res.json({ visits, total: visits.length });
  if (path.startsWith("/visits/seller/") && method === "GET") {
    const sellerId = Number(path.split("/").slice(-1)[0]);
    return res.json(visits.filter((visit) => visit.sellerId === sellerId));
  }
  if (path.startsWith("/visits/") && method === "GET") {
    const visit = visits.find((item) => item.id === Number(path.split("/").slice(-1)[0]));
    return visit ? res.json(visit) : res.status(404).json({ error: "Visit not found" });
  }
  if (path === "/visits" && method === "POST") return res.status(201).json({ id: 99, ...body });

  if (path.startsWith("/suggestions/seller/") && method === "GET") {
    const sellerId = Number(path.split("/")[3]);
    return res.json({ suggestions: suggestions.filter((item) => item.sellerIds.includes(sellerId)), total: suggestions.length });
  }
  if (path === "/suggestions" && method === "GET") return res.json({ suggestions, total: suggestions.length });
  if (path === "/suggestions" && method === "POST") {
    const suggestion = { id: Date.now(), date: new Date().toISOString(), ...body };
    suggestions.unshift(suggestion);
    return res.status(201).json(suggestion);
  }
  if (path.startsWith("/suggestions/") && method === "PATCH") return res.json({ message: "Suggestion updated" });

  if (method === "DELETE") return res.status(204).send();
  if (["PUT", "PATCH", "POST"].includes(method)) return res.json({ id: Number(path.split("/").slice(-1)[0]) || 99, ...body });
  return res.status(404).json({ error: "Demo endpoint not found", path });
});

export default router;