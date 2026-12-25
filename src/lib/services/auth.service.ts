import type { UserRole, UserSession } from "@/lib/types";
import { API_CONFIG, apiRequest, simulatedLatency } from "./api-client";

export interface DemoAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  title: string;
  department: string;
  avatarInitials: string;
  summary: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: "usr-admin",
    email: "admin@ecosort.gov",
    password: "EcoSort!2026",
    name: "Elena Vance",
    role: "admin",
    title: "Director of Smart Sanitation",
    department: "Municipal Environmental Dept.",
    avatarInitials: "EV",
    summary: "Full access: zones, AI thresholds, cameras, dispatch & exports.",
  },
  {
    id: "usr-operator",
    email: "operator@ecosort.gov",
    password: "OpsField!2026",
    name: "Marcus Thorne",
    role: "operator",
    title: "Lead Sorting & Dispatch Operator",
    department: "Central MRF Operations",
    avatarInitials: "MT",
    summary: "Run scans, verify/override items, triage alerts & dispatch fleet.",
  },
  {
    id: "usr-analyst",
    email: "analyst@ecosort.gov",
    password: "EcoData!2026",
    name: "Dr. Aria Lin",
    role: "analyst",
    title: "Circular Economy Analyst",
    department: "City Sustainability Office",
    avatarInitials: "AL",
    summary: "Read analytics, inspect recovery yield, model ROI & export reports.",
  },
];

export const authService = {
  async signIn(email: string, password: string): Promise<UserSession> {
    if (!API_CONFIG.useMock) {
      return apiRequest<UserSession>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
    }

    await simulatedLatency(480);

    const normalized = email.trim().toLowerCase();
    const matched = DEMO_ACCOUNTS.find((a) => a.email === normalized);

    if (!password || password.length < 4) {
      throw new Error("Please enter a valid password (min 4 characters).");
    }

    if (matched) {
      return {
        id: matched.id,
        email: matched.email,
        name: matched.name,
        role: matched.role,
        title: matched.title,
        department: matched.department,
        avatarInitials: matched.avatarInitials,
        signedInAt: new Date().toISOString(),
      };
    }

    // Allow custom municipal email sign-in as demo admin for frictionless testing
    if (!normalized.includes("@")) {
      throw new Error("Please enter a valid municipal email address.");
    }
    const namePart = normalized
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const initials = namePart
      .split(" ")
      .slice(0, 2)
      .map((s) => s[0] ?? "M")
      .join("")
      .toUpperCase();

    return {
      id: `usr-${Date.now()}`,
      email: normalized,
      name: namePart || "Municipal User",
      role: "admin",
      title: "Municipal Administrator (Demo)",
      department: "Smart Waste Command",
      avatarInitials: initials || "MU",
      signedInAt: new Date().toISOString(),
    };
  },
};
