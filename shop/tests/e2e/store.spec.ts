import { expect, test } from "@playwright/test";

test("recorrido completo: filtro, carrito persistente, acceso demo y pago local", async ({ page }) => {
  await page.goto("/?estancia=LIVING&max=20000&disponible=1");
  await expect(page).toHaveURL(/estancia=LIVING/);
  await expect(page.getByRole("heading", { name: "Objetos de luz, sin ruido" })).toBeVisible();

  const firstCard = page.locator(".product-card").first();
  const finish = firstCard.getByLabel(/Acabado de/);
  await finish.selectOption({ label: "Terracota" });
  await expect(firstCard).toContainText("177,00");
  const addButton = firstCard.getByRole("button", { name: "Añadir" });
  await addButton.click();
  await expect(page.getByRole("link", { name: /Carrito, 1 artículos/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: /Carrito, 1 artículos/ })).toBeVisible();

  await page.goto("/acceso?callbackUrl=/carrito");
  await page.getByRole("button", { name: "Entrar como comprador demo" }).click();
  await page.waitForURL("**/carrito");
  await page.getByRole("button", { name: "Reservar y pagar" }).click();
  await page.waitForURL("**/pago/**");
  await page.getByRole("button", { name: "Simular éxito" }).click();
  await page.waitForURL(/pago\/resultado/);
  await expect(page.getByRole("heading", { name: "Pago confirmado." })).toBeVisible();
  await page.goto("/pedidos");
  await expect(page.getByRole("heading", { name: "Mis pedidos" })).toBeVisible();
  await expect(page.locator(".order-card").first()).toBeVisible();
});

test("el inventario está protegido para visitantes", async ({ request }) => {
  const response = await request.get("/api/admin/inventory");
  expect(response.status()).toBe(401);
});
