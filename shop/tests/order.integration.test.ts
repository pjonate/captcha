import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PaymentOutcome, PrismaClient } from "@prisma/client";

import { createOrder, getOrderForUser, processPayment, releaseExpiredReservations } from "@/lib/orders";

const prisma = new PrismaClient();
const databaseAvailable = Boolean(process.env.DATABASE_URL);

describe.skipIf(!databaseAvailable)("reservas y pagos contra PostgreSQL", () => {
  let userA = "";
  let userB = "";
  let productId = "";
  let raceVariantId = "";
  let cancellationVariantId = "";
  let expiryVariantId = "";

  beforeAll(async () => {
    const suffix = Date.now().toString();
    const first = await prisma.user.create({ data: { name: "Carrera A", email: `race-a-${suffix}@atelier.test`, passwordHash: "test", role: "BUYER" } });
    const second = await prisma.user.create({ data: { name: "Carrera B", email: `race-b-${suffix}@atelier.test`, passwordHash: "test", role: "BUYER" } });
    userA = first.id;
    userB = second.id;
    const product = await prisma.product.create({ data: { slug: `test-${suffix}`, name: "Fixture de carrera", description: "Fixture", room: "LIVING", measurements: "1 × 1 cm", lightTemperature: "2700 K", collectionLabel: "Tests", variants: { create: [
      { sku: `TEST-RACE-${suffix}`, finish: "race", finishLabel: "Carrera", colorHex: "#000", priceCents: 12345, stock: 1, illustrationSvg: "<svg />" },
      { sku: `TEST-CANCEL-${suffix}`, finish: "cancel", finishLabel: "Cancelación", colorHex: "#000", priceCents: 9876, stock: 1, illustrationSvg: "<svg />" },
      { sku: `TEST-EXPIRY-${suffix}`, finish: "expiry", finishLabel: "Caducidad", colorHex: "#000", priceCents: 4567, stock: 1, illustrationSvg: "<svg />" },
    ] } } });
    productId = product.id;
    const variants = await prisma.productVariant.findMany({ where: { productId }, orderBy: { sku: "asc" } });
    raceVariantId = variants.find((variant) => variant.sku.includes("RACE"))!.id;
    cancellationVariantId = variants.find((variant) => variant.sku.includes("CANCEL"))!.id;
    expiryVariantId = variants.find((variant) => variant.sku.includes("EXPIRY"))!.id;
  });

  afterAll(async () => {
    await prisma.paymentEvent.deleteMany({ where: { order: { userId: { in: [userA, userB] } } } });
    await prisma.payment.deleteMany({ where: { order: { userId: { in: [userA, userB] } } } });
    await prisma.stockReservation.deleteMany({ where: { order: { userId: { in: [userA, userB] } } } });
    await prisma.orderLine.deleteMany({ where: { order: { userId: { in: [userA, userB] } } } });
    await prisma.order.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.product.delete({ where: { id: productId } });
    await prisma.user.deleteMany({ where: { id: { in: [userA, userB] } } });
    await prisma.$disconnect();
  });

  it("permite una sola reserva cuando dos compradores compiten por una unidad", async () => {
    const results = await Promise.allSettled([
      createOrder(userA, `race-a-${Date.now()}`, [{ variantId: raceVariantId, quantity: 1 }]),
      createOrder(userB, `race-b-${Date.now()}`, [{ variantId: raceVariantId, quantity: 1 }]),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: raceVariantId } })).stock).toBe(0);
  });

  it("hace idempotentes el formulario repetido y el evento de pago", async () => {
    const key = `idempotent-${Date.now()}`;
    const first = await createOrder(userA, key, [{ variantId: cancellationVariantId, quantity: 1, priceCents: 1 } as never]);
    const repeated = await createOrder(userA, key, [{ variantId: cancellationVariantId, quantity: 1 }]);
    expect(repeated.id).toBe(first.id);
    expect(first.totalCents).toBe(9876);

    const paid = await processPayment({ userId: userA, orderId: first.id, provider: "test", outcome: PaymentOutcome.SUCCESS, externalEventId: "test-event-1" });
    const repeatedEvent = await processPayment({ userId: userA, orderId: first.id, provider: "test", outcome: PaymentOutcome.SUCCESS, externalEventId: "test-event-1" });
    expect(paid.status).toBe("PAID");
    expect(repeatedEvent.status).toBe("PAID");
    expect(await prisma.paymentEvent.count({ where: { provider: "test", externalEventId: "test-event-1" } })).toBe(1);
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: cancellationVariantId } })).stock).toBe(0);
  });

  it("libera una cancelación y una caducidad exactamente una vez, y marca el pago tardío", async () => {
    const cancelOrder = await createOrder(userB, `cancel-${Date.now()}`, [{ variantId: expiryVariantId, quantity: 1 }]);
    await processPayment({ userId: userB, orderId: cancelOrder.id, provider: "test", outcome: PaymentOutcome.CANCELLED, externalEventId: "cancel-event-1" });
    await processPayment({ userId: userB, orderId: cancelOrder.id, provider: "test", outcome: PaymentOutcome.CANCELLED, externalEventId: "cancel-event-2" });
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: expiryVariantId } })).stock).toBe(1);

    const expiring = await createOrder(userB, `expire-${Date.now()}`, [{ variantId: expiryVariantId, quantity: 1 }]);
    await prisma.stockReservation.updateMany({ where: { orderId: expiring.id }, data: { expiresAt: new Date(Date.now() - 60_000) } });
    expect(await releaseExpiredReservations()).toBe(1);
    expect(await releaseExpiredReservations()).toBe(0);
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: expiryVariantId } })).stock).toBe(1);
    const late = await processPayment({ orderId: expiring.id, provider: "test", outcome: PaymentOutcome.SUCCESS, externalEventId: "late-event-1" });
    expect(late.status).toBe("EXPIRED");
    expect(late.payments[0]?.status).toBe("LATE");
    expect(await getOrderForUser(userB, expiring.id)).not.toBeNull();
  });
});
