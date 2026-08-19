import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const clientSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal("")),
  whatsapp: z.string().optional(),
});

export async function listClients(req: Request, res: Response) {
  const clients = await prisma.client.findMany({
    where: { userId: req.userId },
    orderBy: { name: "asc" },
  });
  return res.json(clients);
}

export async function createClient(req: Request, res: Response) {
  const data = clientSchema.parse(req.body);
  const client = await prisma.client.create({
    data: { ...data, userId: req.userId as string },
  });
  return res.status(201).json(client);
}
