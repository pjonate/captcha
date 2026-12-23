import { OrderStatus, PaymentOutcome, PaymentStatus, Prisma, ReservationStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

const orderInclude = {
  lines: { orderBy: { createdAt: "asc" as const } },
  reservations: true,
  payments: { orderBy: { createdAt: "desc" as const } },
} satisfies Prisma.OrderInclude;

export type OrderWithDetails = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export type OrderRequestLine = { variantId: string; quantity: number };

export class StockConflictError extends Error {
  constructor(public readonly conflicts: Array<{ variantId: string; available: number }>) {
    super("Una o más variantes ya no tienen existencias suficientes.");
    this.name = "StockConflictError";
  }
}

export class OrderNotFoundError extends Error {
  constructor() {
    super("Pedido no encontrado.");
    this.name = "OrderNotFoundError";
  }
}

export class OrderInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderInputError";
  }
}

function reservationMinutes(): number {
  const configured = Number(process.env.RESERVATION_MINUTES ?? 15);
  return Number.isFinite(configured) && configured >= 1 && configured <= 120 ? configured : 15;
}

function isSerializationError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034";
}

async function serializable<T>(work: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await prisma.$transaction(work, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (!isSerializationError(error) || attempt === 2) throw error;
    }
  }
  throw new Error("No se pudo completar la transacción.");
}

export async function releaseExpiredReservations(tx: Prisma.TransactionClient | typeof prisma = prisma, now = new Date()): Promise<number> {
  const expired = await tx.stockReservation.findMany({ where: { status: ReservationStatus.ACTIVE, expiresAt: { lte: now } } });
  let released = 0;

  for (const reservation of expired) {
    const updated = await tx.stockReservation.updateMany({
      where: { id: reservation.id, status: ReservationStatus.ACTIVE },
      data: { status: ReservationStatus.RELEASED, releasedAt: now },
    });
    if (updated.count !== 1) continue;

    await tx.productVariant.update({ where: { id: reservation.variantId }, data: { stock: { increment: reservation.quantity } } });
    await tx.order.updateMany({ where: { id: reservation.orderId, status: OrderStatus.PENDING_PAYMENT }, data: { status: OrderStatus.EXPIRED } });
    await tx.payment.updateMany({ where: { orderId: reservation.orderId, status: PaymentStatus.PENDING }, data: { status: PaymentStatus.LATE } });
    released += 1;
  }

  return released;
}

async function releaseOrderReservations(tx: Prisma.TransactionClient, orderId: string, now: Date): Promise<void> {
  const reservations = await tx.stockReservation.findMany({ where: { orderId, status: ReservationStatus.ACTIVE } });
  for (const reservation of reservations) {
    const updated = await tx.stockReservation.updateMany({
      where: { id: reservation.id, status: ReservationStatus.ACTIVE },
      data: { status: ReservationStatus.RELEASED, releasedAt: now },
    });
    if (updated.count === 1) {
      await tx.productVariant.update({ where: { id: reservation.variantId }, data: { stock: { increment: reservation.quantity } } });
    }
  }
}

function aggregateLines(lines: OrderRequestLine[]): OrderRequestLine[] {
  const aggregated = new Map<string, number>();
  for (const line of lines) {
    if (!line.variantId || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 20) {
      throw new OrderInputError("Cada línea debe tener una variante y una cantidad entre 1 y 20.");
    }
    aggregated.set(line.variantId, (aggregated.get(line.variantId) ?? 0) + line.quantity);
  }
  if (aggregated.size === 0) throw new OrderInputError("El carrito está vacío.");
  return [...aggregated.entries()].map(([variantId, quantity]) => ({ variantId, quantity }));
}

export async function createOrder(userId: string, idempotencyKey: string, inputLines: OrderRequestLine[]): Promise<OrderWithDetails> {
  if (!idempotencyKey || idempotencyKey.length > 160) throw new OrderInputError("Falta una clave de idempotencia válida.");
  const lines = aggregateLines(inputLines);

  return serializable(async (tx) => {
    await releaseExpiredReservations(tx);
    const previous = await tx.order.findUnique({ where: { idempotencyKey }, include: orderInclude });
    if (previous) {
      if (previous.userId !== userId) throw new OrderInputError("La clave de idempotencia ya pertenece a otro comprador.");
      return previous;
    }

    const variants = await tx.productVariant.findMany({ where: { id: { in: lines.map((line) => line.variantId) } }, include: { product: true } });
    const variantsById = new Map(variants.map((variant) => [variant.id, variant]));
    if (variants.length !== lines.length) throw new OrderInputError("Una variante del carrito ya no existe.");

    const conflicts: Array<{ variantId: string; available: number }> = [];
    for (const line of lines) {
      const changed = await tx.productVariant.updateMany({
        where: { id: line.variantId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (changed.count !== 1) {
        const current = await tx.productVariant.findUnique({ where: { id: line.variantId }, select: { stock: true } });
        conflicts.push({ variantId: line.variantId, available: current?.stock ?? 0 });
      }
    }
    if (conflicts.length > 0) throw new StockConflictError(conflicts);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + reservationMinutes() * 60_000);
    const preparedLines = lines.map((line) => {
      const variant = variantsById.get(line.variantId)!;
      const lineTotalCents = variant.priceCents * line.quantity;
      return {
        variantId: variant.id,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        sku: variant.sku,
        finishLabel: variant.finishLabel,
        unitPriceCents: variant.priceCents,
        quantity: line.quantity,
        lineTotalCents,
      };
    });
    const totalCents = preparedLines.reduce((sum, line) => sum + line.lineTotalCents, 0);

    return tx.order.create({
      data: {
        userId,
        totalCents,
        idempotencyKey,
        expiresAt,
        lines: { create: preparedLines },
        reservations: { create: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity, expiresAt })) },
      },
      include: orderInclude,
    });
  });
}

export async function getOrderForUser(userId: string, orderId: string): Promise<OrderWithDetails | null> {
  await releaseExpiredReservations();
  return prisma.order.findFirst({ where: { id: orderId, userId }, include: orderInclude });
}

export async function listOrdersForUser(userId: string): Promise<OrderWithDetails[]> {
  await releaseExpiredReservations();
  return prisma.order.findMany({ where: { userId }, include: orderInclude, orderBy: { createdAt: "desc" } });
}

export async function processPayment(input: {
  userId?: string;
  orderId: string;
  provider: string;
  outcome: PaymentOutcome;
  externalEventId: string;
  payload?: Prisma.InputJsonValue;
}): Promise<OrderWithDetails> {
  return serializable(async (tx) => {
    await releaseExpiredReservations(tx);
    const order = await tx.order.findUnique({ where: { id: input.orderId }, include: orderInclude });
    if (!order || (input.userId && order.userId !== input.userId)) throw new OrderNotFoundError();

    const repeatedEvent = await tx.paymentEvent.findUnique({ where: { provider_externalEventId: { provider: input.provider, externalEventId: input.externalEventId } } });
    if (repeatedEvent) {
      if (repeatedEvent.orderId !== order.id) throw new OrderInputError("El evento de pago ya pertenece a otro pedido.");
      return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
    }

    await tx.paymentEvent.create({
      data: {
        provider: input.provider,
        externalEventId: input.externalEventId,
        orderId: order.id,
        outcome: input.outcome,
        payload: input.payload ?? { orderId: order.id, outcome: input.outcome },
      },
    });
    const payment = await tx.payment.upsert({
      where: { orderId_provider: { orderId: order.id, provider: input.provider } },
      create: { orderId: order.id, provider: input.provider, status: PaymentStatus.PENDING },
      update: {},
    });
    const now = new Date();

    if (order.status === OrderStatus.PENDING_PAYMENT && input.outcome === PaymentOutcome.SUCCESS) {
      const currentReservations = await tx.stockReservation.findMany({ where: { orderId: order.id } });
      const valid = currentReservations.length > 0 && currentReservations.every((reservation) => reservation.status === ReservationStatus.ACTIVE && reservation.expiresAt > now);
      if (valid) {
        await tx.stockReservation.updateMany({ where: { orderId: order.id, status: ReservationStatus.ACTIVE }, data: { status: ReservationStatus.CONFIRMED, confirmedAt: now } });
        await tx.order.update({ where: { id: order.id }, data: { status: OrderStatus.PAID } });
        await tx.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.SUCCEEDED, providerReference: input.externalEventId } });
      } else {
        await releaseOrderReservations(tx, order.id, now);
        await tx.order.update({ where: { id: order.id }, data: { status: OrderStatus.EXPIRED } });
        await tx.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.LATE, providerReference: input.externalEventId } });
      }
    } else if (order.status === OrderStatus.PENDING_PAYMENT && input.outcome !== PaymentOutcome.SUCCESS) {
      await releaseOrderReservations(tx, order.id, now);
      await tx.order.update({ where: { id: order.id }, data: { status: input.outcome === PaymentOutcome.CANCELLED ? OrderStatus.CANCELLED : OrderStatus.PAYMENT_REJECTED } });
      await tx.payment.update({ where: { id: payment.id }, data: { status: input.outcome === PaymentOutcome.CANCELLED ? PaymentStatus.CANCELLED : PaymentStatus.REJECTED, providerReference: input.externalEventId } });
    } else if (order.status === OrderStatus.EXPIRED && input.outcome === PaymentOutcome.SUCCESS) {
      await tx.payment.update({ where: { id: payment.id }, data: { status: PaymentStatus.LATE, providerReference: input.externalEventId } });
    }

    return tx.order.findUniqueOrThrow({ where: { id: order.id }, include: orderInclude });
  });
}
