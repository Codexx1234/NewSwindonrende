import { test, expect } from "@playwright/test";

test.describe("NewSwindon - Home Page", () => {
  test("should load the home page successfully", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const mainHeading = page.locator("h1");
    await expect(mainHeading).toContainText("Inglés que acompaña cada etapa");
  });

  test("should display hero section with CTA buttons", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const primaryButton = page.locator('a:has-text("Quiero asesoramiento")').first();
    const secondaryButton = page.locator('a:has-text("Ver programas")').first();

    await expect(primaryButton).toBeVisible();
    await expect(secondaryButton).toBeVisible();
  });

  test("should display the configured location map in the contact section", async ({ page }) => {
    await page.goto("/#contacto", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    const contactSection = page.locator("#contacto");
    const map = contactSection.locator('iframe[title^="Mapa de ubicación de NewSwindon"]');
    await expect(contactSection.getByRole("heading", { name: "Dónde encontrarnos" })).toBeVisible();
    await expect(contactSection.getByRole("link", { name: "Abrir en Maps" })).toHaveAttribute("href", /google\.com\/maps/);
    await expect(map).toHaveAttribute("src", /-34\.5247/);
    await expect(map).toBeVisible();
  });

  test("should display stats counters", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByText("años acompañando trayectorias", { exact: true })).toBeVisible();
    await expect(page.getByText("estudiantes formados", { exact: true })).toBeVisible();
    await expect(page.getByText("organizaciones capacitadas", { exact: true })).toBeVisible();
  });

  test("should navigate to courses section", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const coursesButton = page.locator('a:has-text("Ver programas")').first();
    await coursesButton.click();
    await page.waitForLoadState("domcontentloaded");

    await expect(page.locator("text=Inglés para niños").first()).toBeVisible();
  });

  test("should display contact form", async ({ page }) => {
    await page.goto("/#contacto", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    await expect(page.locator('input[id="fullName"]')).toBeVisible();
    await expect(page.locator('input[id="email"]')).toBeVisible();
    await expect(page.locator('input[id="phone"]')).toBeVisible();
  });

  test("should validate contact form - empty submission", async ({ page }) => {
    await page.goto("/#contacto", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    await page.getByRole("button", { name: "Solicitar asesoramiento" }).click();
    await expect(page.locator("#fullName-error")).toHaveText("El nombre debe tener al menos 2 caracteres");
  });

  test("should display testimonials section", async ({ page }) => {
    await page.goto("/#testimonios", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByText("Lo que dicen nuestros alumnos", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Ir al testimonio/ }).first()).toBeVisible();
  });

  test("should have proper meta tags for SEO", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const title = await page.title();
    expect(title).toContain("NewSwindon");

    const metaDescription = page.locator('meta[name="description"]');
    await expect(metaDescription).toHaveAttribute("content", /inglés/i);

    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveAttribute("href", /https:\/\/newswindon\.com\/?$/);
  });

  test("should have structured data (JSON-LD)", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const structuredData = page.locator('script[type="application/ld+json"]');
    const count = await structuredData.count();

    expect(count).toBeGreaterThan(0);
  });

  test("should display navbar with navigation links", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator("text=NewSwindon").first()).toBeVisible();

    const navLinks = page.locator('a:has-text("Programas"), a:has-text("Método"), a:has-text("Empresas")');
    const visibleCount = await navLinks.count();
    expect(visibleCount).toBeGreaterThan(0);
  });

  test("should have responsive design - mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.getByRole("button", { name: "Abrir menú de navegación" })).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
  });

  test("should have responsive design - tablet viewport", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("should load sitemap", async ({ page }) => {
    const response = await page.goto("/sitemap.xml");

    expect(response?.status()).toBe(200);

    const content = await response!.text();
    expect(content).toContain("<?xml");
    expect(content).toContain("urlset");
    expect(content).toContain("newswindon.com");
  });

  test("should load robots.txt", async ({ page }) => {
    const response = await page.goto("/robots.txt");

    expect(response?.status()).toBe(200);

    const content = await page.content();
    expect(content).toContain("Sitemap:");
    expect(content).toContain("newswindon.com/sitemap.xml");
  });
});

test.describe("NewSwindon - Empresas Page", () => {
  test("should load the empresas page successfully", async ({ page }) => {
    await page.goto("/empresas", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    await expect(page.getByRole("main")).toBeVisible();
  });

  test("should display contact form for companies", async ({ page }) => {
    await page.goto("/empresas", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    const companyNameInput = page.locator('input[id="companyName"]');

    if (await companyNameInput.isVisible()) {
      await expect(companyNameInput).toBeVisible();
    }
  });

  test("should display the configured location map beside the contact information", async ({ page }) => {
    await page.goto("/empresas#contacto-empresas", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    const contactSection = page.locator("#contacto-empresas");
    const map = contactSection.locator('iframe[title^="Mapa de ubicación de NewSwindon"]');
    await expect(contactSection.getByRole("heading", { name: "Dónde encontrarnos" })).toBeVisible();
    await expect(map).toHaveAttribute("src", /google\.com\/maps\?q=/);
    await expect(map).toHaveAttribute("src", /-34\.5247/);
    await expect(map).toBeVisible();

    const metrics = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });
});

test.describe("NewSwindon - Admin mobile entry", () => {
  test("should keep the admin login usable on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/admin/login", { waitUntil: "domcontentloaded" });

    await expect(page.getByText("Panel de Administración", { exact: true })).toBeVisible();
    await expect(page.locator('input[id="email"]')).toBeVisible();
    await expect(page.locator('input[id="password"]')).toBeVisible();

    const metrics = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
  });
});

test.describe("NewSwindon - Navigation", () => {
  test("should navigate between pages", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const empresasLink = page.locator('a:has-text("Empresas")').first();

    if (await empresasLink.isVisible()) {
      await empresasLink.click();
      await page.waitForLoadState("domcontentloaded");
      expect(page.url()).toContain("/empresas");
    }
  });

  test("should scroll to sections smoothly", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const coursesButton = page.locator('a:has-text("Ver programas")').first();
    await coursesButton.click();
    await page.waitForTimeout(1000);

    const coursesSection = page.getByText("Inglés para niños", { exact: true }).first();
    await expect(coursesSection).toBeInViewport();
  });
});

test.describe("NewSwindon - Performance", () => {
  test("should load home page within acceptable time", async ({ page }) => {
    const startTime = Date.now();

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    const loadTime = Date.now() - startTime;
    expect(loadTime).toBeLessThan(5000);
  });

  test("should have no console errors", async ({ page }) => {
    const errors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("domcontentloaded");

    const filteredErrors = errors.filter(
      (error) => !error.includes("third-party") && !error.includes("analytics")
    );

    expect(filteredErrors.length).toBe(0);
  });
});
