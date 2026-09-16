import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { HttpError } from "../../shared/_core/errors";
import { sdk } from "./sdk";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null;

  try {
    user = await sdk.authenticateRequest(opts.req);
  } catch (error) {
    // Missing/invalid sessions are expected on public procedures. Infrastructure
    // errors (database/cache/etc.) must propagate instead of being disguised as
    // an anonymous request, otherwise outages become misleading 401 responses.
    if (
      error instanceof HttpError &&
      (error.statusCode === 401 || error.statusCode === 403)
    ) {
      user = null;
    } else {
      throw error;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
