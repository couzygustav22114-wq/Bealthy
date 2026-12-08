"use client";
import { createContext, useContext } from "react";

/** Which external services are configured. Booleans only — computed on the server, never secrets. */
export type IntegrationFlags = { supabase: boolean; userDataInDb: boolean; ai: boolean; email: boolean; payments: boolean; brainModel: boolean };

const Ctx = createContext<IntegrationFlags>({ supabase: false, userDataInDb: false, ai: false, email: false, payments: false, brainModel: false });

export function IntegrationsProvider({ value, children }: { value: IntegrationFlags; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useIntegrations = () => useContext(Ctx);
