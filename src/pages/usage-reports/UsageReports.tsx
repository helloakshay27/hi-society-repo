/**
 * Every usage dashboard in this app except Runwal (which has its own page, with Downloads & sign-ups) uses
 * the one report (../posthog-runwal-dashboard/UsageReportDashboard): the same layout, user journeys, people
 * lists behind every people number, Recent activity at the top right with a download loader, and no email,
 * phone or site id anywhere. Residential dashboards narrow by society, commercial ones by site.
 */
import React from 'react';
import { UsageReportDashboard, type UsageReportConfig } from '../posthog-runwal-dashboard/UsageReportDashboard';
import { ADOPTION_API } from '../posthog-runwal-dashboard/api/api';
import { fetchAllSites as fetchFmSites } from '../../features/posthog-dashboard/api/sitesApi';
import { fetchAllSites as fetchSmartSecureSites } from '../../features/smartsecure-dashboard/api/sitesApi';

// ---------- residential: society-wise where the app stamps the society ----------
export const RESIDENTIAL_REPORTS: Record<string, UsageReportConfig> = {
  godrej: {
    key: 'godrej', apiPath: ADOPTION_API.godrej, title: 'Godrej Living',
    brandName: 'Godrej Living', brandMini: 'GL', brandSub: 'Godrej · resident app', scope: 'society',
  },
  kraheja: {
    key: 'kraheja', apiPath: ADOPTION_API.kraheja, title: 'K Raheja Corp Homes',
    brandName: 'K Raheja', brandMini: 'KR', brandSub: 'K Raheja Corp Homes · resident & prospect app', scope: 'society',
  },
  lacircle: {
    key: 'lacircle', apiPath: ADOPTION_API.lacircle, title: 'La Circle',
    brandName: 'La Circle', brandMini: 'LC', brandSub: 'Rustomjee La Circle · resident app', scope: 'society',
  },
  artesia: {
    key: 'artesia', apiPath: ADOPTION_API.artesia, title: 'Artesia',
    brandName: 'Artesia', brandMini: 'AR', brandSub: 'Artesia · resident app', scope: 'society',
  },
  sunteck: {
    key: 'sunteck', apiPath: ADOPTION_API.sunteck, title: 'Sunteck Realty',
    brandName: 'Sunteck', brandMini: 'ST', brandSub: 'Sunteck Realty · resident app', scope: 'society',
  },
  suncity: {
    key: 'suncity', apiPath: ADOPTION_API.suncity, title: 'Suncity',
    brandName: 'Suncity', brandMini: 'SC', brandSub: 'Suncity · resident app', scope: 'society',
  },
  // These apps stamp no society on their events, so they have no society picker.
  mypiramal: {
    key: 'mypiramal', apiPath: ADOPTION_API.mypiramal, title: 'My Piramal',
    brandName: 'My Piramal', brandMini: 'MP', brandSub: 'My Piramal · resident app', scope: 'none',
    filterExtras: { deviceType: 'Mobile', includeAnonymous: true },
    adoptionSubtitle:
      'Measure how effectively residents adopt and engage with the app’s major modules, and whether they keep coming back day over day.',
  },
  kalpataru: {
    key: 'kalpataru', apiPath: ADOPTION_API.kalpataru, title: 'Kalpataru',
    brandName: 'Kalpataru', brandMini: 'KL', brandSub: 'Kalpataru · resident app', scope: 'none',
  },
  hiSociety: {
    key: 'hi-society', apiPath: ADOPTION_API.hiSociety, title: 'Hi Society',
    brandName: 'Hi Society', brandMini: 'HS', brandSub: 'Hi Society · web app', scope: 'none', anyDevice: true,
  },
};

// ---------- commercial: site-wise ----------
export const COMMERCIAL_REPORTS: Record<string, UsageReportConfig> = {
  lockated: {
    key: 'lockated', apiPath: ADOPTION_API.lockated, title: 'Lockated',
    brandName: 'Lockated', brandMini: 'LK', brandSub: 'Lockated · app', scope: 'site', anyDevice: true,
    fetchSites: fetchFmSites,
  },
  smartsecure: {
    key: 'smartsecure', apiPath: ADOPTION_API.smartsecure, title: 'SmartSecure',
    brandName: 'SmartSecure', brandMini: 'SS', brandSub: 'SmartSecure · app', scope: 'site', anyDevice: true,
    fetchSites: fetchSmartSecureSites,
  },
  quikgate: {
    key: 'quikgate', apiPath: ADOPTION_API.quikgate, title: 'QuikGate',
    brandName: 'QuikGate', brandMini: 'QG', brandSub: 'QuikGate · app', scope: 'site', anyDevice: true,
    fetchSites: fetchSmartSecureSites,
  },
  accounting: {
    key: 'accounting', apiPath: ADOPTION_API.accounting, title: 'Accounting',
    brandName: 'Accounting', brandMini: 'AC', brandSub: 'Accounting · web app', scope: 'site', anyDevice: true,
  },
};

const report = (config: UsageReportConfig): React.FC => {
  const Report: React.FC = () => <UsageReportDashboard config={config} />;
  Report.displayName = `UsageReport(${config.key})`;
  return Report;
};

export const GodrejUsageReport = report(RESIDENTIAL_REPORTS.godrej);
export const KRahejaUsageReport = report(RESIDENTIAL_REPORTS.kraheja);
export const LacircleUsageReport = report(RESIDENTIAL_REPORTS.lacircle);
export const ArtesiaUsageReport = report(RESIDENTIAL_REPORTS.artesia);
export const SunteckUsageReport = report(RESIDENTIAL_REPORTS.sunteck);
export const SuncityUsageReport = report(RESIDENTIAL_REPORTS.suncity);
export const MyPiramalUsageReport = report(RESIDENTIAL_REPORTS.mypiramal);
export const KalpataruUsageReport = report(RESIDENTIAL_REPORTS.kalpataru);
export const HiSocietyUsageReport = report(RESIDENTIAL_REPORTS.hiSociety);
export const LockatedUsageReport = report(COMMERCIAL_REPORTS.lockated);
export const SmartSecureUsageReport = report(COMMERCIAL_REPORTS.smartsecure);
export const QuikGateUsageReport = report(COMMERCIAL_REPORTS.quikgate);
export const AccountingUsageReport = report(COMMERCIAL_REPORTS.accounting);
