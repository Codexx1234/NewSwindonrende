import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database module
vi.mock("./db", () => ({
  createAuditLog: vi.fn().mockResolvedValue(undefined),
  updateContact: vi.fn().mockResolvedValue(undefined),
  setSetting: vi.fn().mockResolvedValue(undefined),
  setSettingsBulk: vi.fn().mockResolvedValue(undefined),
  getSetting: vi.fn().mockImplementation(
    async (key: string) =>
      ({
        site_phone: "15 3070-7350",
        site_email: "swindoncollege2@gmail.com",
        site_address: "Carapachay, Buenos Aires, Argentina",
        site_hours: "Lunes a Viernes: 9:00 - 21:00",
        site_latitude: "-34.5247",
        site_longitude: "-58.5256",
        feature_chatbot: "true",
        admin_email: "admin@newswindon.com",
        google_admin_email: "gabinicogomez@gmail.com",
      })[key] ?? ""
  ),
  getAllSettings: vi.fn().mockResolvedValue([
    { key: "site_phone", value: "15 3070-7350" },
    { key: "site_email", value: "swindoncollege2@gmail.com" },
    { key: "site_address", value: "Carapachay, Buenos Aires, Argentina" },
    { key: "site_hours", value: "Lunes a Viernes: 9:00 - 21:00" },
    { key: "site_latitude", value: "-34.5247" },
    { key: "site_longitude", value: "-58.5256" },
    { key: "feature_chatbot", value: "true" },
    { key: "admin_email", value: "admin@newswindon.com" },
    { key: "google_admin_email", value: "gabinicogomez@gmail.com" },
  ]),
  getAllUsers: vi.fn().mockResolvedValue([]),
  trackMetric: vi.fn().mockResolvedValue(undefined),
  getRecentMetrics: vi.fn().mockResolvedValue([]),
  createContact: vi.fn().mockResolvedValue({
    id: 1,
    fullName: "Test User",
    email: "test@example.com",
    phone: "123456789",
    contactType: "individual",
    status: "nuevo",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  getAllContacts: vi.fn().mockResolvedValue([
    {
      id: 1,
      fullName: "Test User",
      email: "test@example.com",
      phone: "123456789",
      contactType: "individual",
      status: "nuevo",
      createdAt: new Date(),
      updatedAt: new Date(),
      encryptedData: "v1:secret-envelope",
    },
  ]),
  getContactsCount: vi.fn().mockResolvedValue(1),
  getContactStats: vi.fn().mockResolvedValue({
    total: 10,
    nuevo: 5,
    contactado: 3,
    en_proceso: 1,
    cerrado: 1,
  }),
  updateContactStatus: vi.fn().mockResolvedValue(undefined),
  deleteContact: vi.fn().mockResolvedValue(undefined),
  getActiveTestimonials: vi.fn().mockResolvedValue([
    {
      id: 1,
      authorName: "María González",
      authorRole: "Mamá de Sofía",
      content: "Excelente academia",
      rating: 5,
      isActive: true,
    },
  ]),
  getAllTestimonials: vi.fn().mockResolvedValue([]),
  createTestimonial: vi.fn().mockResolvedValue({ id: 1 }),
  updateTestimonial: vi.fn().mockResolvedValue(undefined),
  deleteTestimonial: vi.fn().mockResolvedValue(undefined),
  getActiveFaqs: vi.fn().mockResolvedValue([
    {
      id: 1,
      question: "¿Qué cursos ofrecen?",
      answer: "Ofrecemos cursos para todas las edades",
      category: "cursos",
      isActive: true,
    },
  ]),
  getAllFaqs: vi.fn().mockResolvedValue([]),
  createFaq: vi.fn().mockResolvedValue({ id: 1 }),
  updateFaq: vi.fn().mockResolvedValue(undefined),
  deleteFaq: vi.fn().mockResolvedValue(undefined),
}));

// Mock notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: "Esta es una respuesta de prueba del chatbot.",
        },
      },
    ],
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "admin-user",
      email: "admin@example.com",
      name: "Admin User",
      loginMethod: "manus",
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createSuperAdminContext(): TrpcContext {
  const context = createAdminContext();
  return {
    ...context,
    user: {
      ...context.user!,
      role: "super_admin",
    },
  };
}

function createUserContext(): TrpcContext {
  return {
    user: {
      id: 2,
      openId: "regular-user",
      email: "user@example.com",
      name: "Regular User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("contacts.submit", () => {
  it("should create a contact successfully", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.submit({
      fullName: "Test User",
      email: "test@example.com",
      phone: "123456789",
      contactType: "individual",
    });

    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("contact");
    expect(result.contact).toHaveProperty("id");
  });

  it("should reject invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.submit({
        fullName: "Test User",
        email: "invalid-email",
        contactType: "individual",
      })
    ).rejects.toThrow();
  });

  it("should reject short names", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.submit({
        fullName: "A",
        email: "test@example.com",
        contactType: "individual",
      })
    ).rejects.toThrow();
  });
});

describe("contacts.list (admin)", () => {
  it("should return contacts for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.list();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("fullName");
    expect(result[0]).toHaveProperty("email");
  });

  it("should reject non-admin users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.contacts.list()).rejects.toThrow("Acceso denegado");
  });
});

describe("contacts.listPage (admin)", () => {
  it("returns a paginated safe DTO with whitelisted sorting", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.listPage({
      page: 1,
      pageSize: 10,
      sortBy: "fullName",
      sortDirection: "asc",
    });

    expect(result).toMatchObject({
      page: 1,
      pageSize: 10,
      totalItems: 1,
      totalPages: 1,
    });
    expect(result.items[0]).toHaveProperty("fullName", "Test User");
    expect(result.items[0]).not.toHaveProperty("encryptedData");
  });

  it("rejects non-admin users", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.contacts.listPage({
        page: 1,
        pageSize: 10,
        sortBy: "createdAt",
        sortDirection: "desc",
      })
    ).rejects.toThrow("Acceso denegado");
  });
});

describe("contacts.stats (admin)", () => {
  it("should return contact statistics for admin users", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.contacts.stats();

    expect(result).toHaveProperty("total");
    expect(result).toHaveProperty("nuevo");
    expect(result).toHaveProperty("contactado");
    expect(typeof result.total).toBe("number");
  });
});

describe("testimonials.list", () => {
  it("should return active testimonials for public users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.testimonials.list();

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("system admin authorization", () => {
  it("allows super admins to notify the owner", async () => {
    const caller = appRouter.createCaller(createSuperAdminContext());
    const result = await caller.system.notifyOwner({
      title: "Security test",
      content: "Permission check",
    });

    expect(result).toHaveProperty("success", true);
  });
});

describe("settings access control", () => {
  it("returns only public settings to anonymous visitors", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.settings.getAll();

    expect(result).toHaveProperty("site_phone");
    expect(result).toHaveProperty("site_latitude", "-34.5247");
    expect(result).toHaveProperty("site_longitude", "-58.5256");
    expect(result).toHaveProperty("feature_chatbot");
    expect(result).not.toHaveProperty("admin_email");
    expect(result).not.toHaveProperty("google_admin_email");
  });

  it("rejects private keys from the public settings endpoint", async () => {
    const caller = appRouter.createCaller(createPublicContext());

    await expect(
      caller.settings.get({ key: "admin_email" as never })
    ).rejects.toThrow();
  });

  it("allows admins to read the full settings set", async () => {
    const caller = appRouter.createCaller(createAdminContext());
    const result = await caller.settings.getAllAdmin();

    expect(result).toHaveProperty("admin_email", "admin@newswindon.com");
    expect(result).toHaveProperty(
      "google_admin_email",
      "gabinicogomez@gmail.com"
    );
  });

  it("rejects full settings access for regular users", async () => {
    const caller = appRouter.createCaller(createUserContext());

    await expect(caller.settings.getAllAdmin()).rejects.toThrow(
      "Acceso denegado"
    );
  });

  it("rejects coordinates outside geographic ranges", async () => {
    const caller = appRouter.createCaller(createAdminContext());

    await expect(
      caller.settings.setBulk([
        { key: "site_latitude", value: "91" },
        { key: "site_longitude", value: "-58.5256" },
      ])
    ).rejects.toThrow("latitud");
  });
});

describe("metrics", () => {
  it("allows anonymous conversion events without exposing visitor data", async () => {
    const caller = appRouter.createCaller(createPublicContext());

    await expect(caller.metrics.trackWhatsAppClick()).resolves.toEqual({
      success: true,
    });
    await expect(caller.metrics.trackPhoneClick()).resolves.toEqual({
      success: true,
    });
    await expect(caller.metrics.trackEmailClick()).resolves.toEqual({
      success: true,
    });
    await expect(caller.metrics.trackMapClick()).resolves.toEqual({
      success: true,
    });
  });

  it("bounds the dashboard metrics range", async () => {
    const caller = appRouter.createCaller(createAdminContext());

    await expect(caller.metrics.getRecent({ days: 91 })).rejects.toThrow();
    await expect(caller.metrics.getRecent({ days: 7 })).resolves.toEqual([]);
  });
});

describe("chatbot.chat", () => {
  it("should return a response for a user message", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.chatbot.ask({
      message: "¿Qué cursos ofrecen?",
    });

    expect(result).toHaveProperty("response");
    expect(typeof result.response).toBe("string");
  });
});
