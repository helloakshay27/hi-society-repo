// @vitest-environment jsdom
// The shared usage report every other dashboard uses (Godrej, K Raheja, La Circle, My Piramal, Kalpataru,
// Artesia, Sunteck, Suncity, Hi Society; Lockated, SmartSecure, QuikGate, Accounting): society-wise for the
// residential apps that stamp a society, site-wise for the commercial ones; no site id shown anywhere.
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { ADOPTION_API, fetchTrafficSession } from "../api/api";
import type { DashboardFilters } from "../api/types";
import { UsageReportDashboard, type UsageReportConfig } from "../UsageReportDashboard";

let fetchMock: ReturnType<typeof vi.fn>;
const calls = () => fetchMock.mock.calls.map((c) => new URL(String(c[0]), "http://localhost"));
const analytics = (endpoint: string) => calls().filter((u) => u.pathname.endsWith(`/adoption/${endpoint}`)).map((u) => Object.fromEntries(u.searchParams.entries()));
beforeEach(() => {
  sessionStorage.clear();
  fetchMock = vi.fn().mockImplementation(async (url: string) => {
    const u = new URL(url, "http://localhost");
    const endpoint = u.pathname.split("/adoption/")[1];
    if (endpoint === "traffic_session") {
      return { ok: true, json: async () => ({ meta: { metric: "traffic_session" }, tiles: { active_users: 12, screen_views: 30, sessions: 15, avg_session_seconds: 60, bounce_rate: 10, recently_online: 1 }, previous: {}, delta_pct: {} }) };
    }
    if (endpoint === "user_journeys") {
      return { ok: true, json: async () => ({ meta: { total: 1, pages: 1, page: 1, per_page: 20 }, people: [
        { user_key: "9", user_id: "9", first_name: "Asha", last_name: "Rao", society_id: "3685", phase: null, sessions: 2, events: 5, last_seen: "2026-12-01T10:00:00+05:30", minutes_ago: 30 },
      ] }) };
    }
    return { ok: true, json: async () => ({}) };
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const renderReport = (config: UsageReportConfig) => render(
  <MemoryRouter>
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <UsageReportDashboard config={config} />
    </QueryClientProvider>
  </MemoryRouter>
);
const base = { siteIds: [], from: "2026-11-01", to: "2026-11-30", token: "t", devPlatform: "all" as const, licensedSeats: null, module: null, subModule: null };

describe("the requests", () => {
  it("site-wise: the chosen site goes as site_id; web + phone apps send no device_type under All platforms", async () => {
    await fetchTrafficSession({ ...base, apiPath: ADOPTION_API.lockated, scopeSiteIds: ["2189"], anyDevice: true } as DashboardFilters);
    await fetchTrafficSession({ ...base, apiPath: ADOPTION_API.lockated, scopeSiteIds: ["2189"], anyDevice: true, devPlatform: "ios" } as DashboardFilters);
    await fetchTrafficSession({ ...base, apiPath: ADOPTION_API.godrej, societyIds: ["3685"] } as DashboardFilters);
    const [all, ios, godrej] = analytics("traffic_session");
    expect(all).toMatchObject({ site_id: "2189" });
    expect(all.device_type).toBeUndefined();
    expect(ios).toMatchObject({ site_id: "2189", device_type: "Mobile", os: "ios" });
    expect(godrej).toMatchObject({ society_id: "3685", device_type: "Mobile" });
    expect(godrej.site_id).toBeUndefined();
  });
});

describe("the report", () => {
  const godrej: UsageReportConfig = {
    key: "godrej-test", apiPath: ADOPTION_API.godrej, title: "Godrej Living", brandName: "Godrej Living", brandMini: "GL",
    brandSub: "Godrej · resident app", scope: "society",
  };
  const lockated: UsageReportConfig = {
    key: "lockated-test", apiPath: ADOPTION_API.lockated, title: "Lockated", brandName: "Lockated", brandMini: "LK",
    brandSub: "Lockated · app", scope: "site", anyDevice: true,
    fetchSites: async () => [{ id: 2189, name: "Tower A site" }, { id: 2190, name: "Tower B site" }],
  };

  it("residential: one report with the society picker, Recent activity at the top, no Downloads & sign-ups", async () => {
    renderReport(godrej);
    await waitFor(() => expect(analytics("traffic_session").length).toBeGreaterThan(0));
    expect(screen.getByLabelText("Society")).toBeTruthy();
    expect(screen.queryByLabelText("Site")).toBeNull();
    expect(screen.getByRole("button", { name: /Recent activity/ })).toBeTruthy();
    expect(document.querySelector(".sidebar .recent-activity")).toBeNull();
    expect([...document.querySelectorAll("[data-section]")].map((s) => (s as HTMLElement).dataset.section)).toEqual(["pgTraffic", "pgAdopt", "pgFlows"]);
    expect(screen.queryByText("Downloads & sign-ups")).toBeNull();
    expect(analytics("traffic_session")[0]).toMatchObject({ device_type: "Mobile" });
  });

  it("commercial: the site picker narrows every request by site_id", async () => {
    renderReport(lockated);
    const site = (await screen.findByLabelText("Site")) as HTMLSelectElement;
    await waitFor(() => expect([...site.options].map((o) => o.text)).toEqual(["All Sites", "Tower A site", "Tower B site"]));
    expect(screen.queryByLabelText("Society")).toBeNull();
    fireEvent.change(site, { target: { value: "2190" } });
    await waitFor(() => expect(analytics("traffic_session").some((p) => p.site_id === "2190")).toBe(true));
    expect(analytics("traffic_session").every((p) => !("device_type" in p) || p.os)).toBe(true);
  });

  it("an API that needs sites (FM): All Sites sends every site of the user; with no sites nothing is asked", async () => {
    const fm: UsageReportConfig = { ...lockated, key: "fm-test", requireSite: true };
    renderReport(fm);
    await waitFor(() => expect(analytics("traffic_session").length).toBeGreaterThan(0));
    expect(analytics("traffic_session").every((p) => p.site_id === "2189,2190")).toBe(true);
    cleanup();
    fetchMock.mockClear();
    renderReport({ ...fm, key: "fm-test-2", fetchSites: async () => [] });
    await screen.findByText(/No sites were found for this login/);
    expect(analytics("traffic_session")).toEqual([]);
  });

  it("user journeys under Workflow Usage, with no site id column or label", async () => {
    renderReport(godrej);
    await waitFor(() => expect(analytics("user_journeys").length).toBeGreaterThan(0), { timeout: 3000 });
    const card = (await screen.findByText("Asha")).closest(".card") as HTMLElement;
    expect([...card.querySelectorAll("th")].map((th) => th.textContent?.replace(/[▲▼]/g, "").trim()).filter(Boolean)).toEqual(["First name", "Last name", "Society", "Sessions", "Last active"]);
    expect(card.textContent).not.toMatch(/Site ID|3685/);
  });
});
