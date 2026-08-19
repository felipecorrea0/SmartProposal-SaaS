import { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";

const catalogItemSchema = z.object({
  name: z.string().min(2),
  defaultPrice: z.number().positive(),
});

export async function listCatalogItems(req: Request, res: Response) {
  const items = await prisma.catalogItem.findMany({
    where: { userId: req.userId },
    orderBy: { name: "asc" },
  });
  return res.json(items);
}

export async function createCatalogItem(req: Request, res: Response) {
  const data = catalogItemSchema.parse(req.body);
  const item = await prisma.catalogItem.create({
    data: { ...data, userId: req.userId as string },
  });
  return res.status(201).json(item);
}
