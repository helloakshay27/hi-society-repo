import React, { useState, useEffect, startTransition } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isSidebarPathActive } from "@/utils/sidebarRouteAliases";
import { useLayout } from "../contexts/LayoutContext";
import { trackSidebarClick } from "@/utils/posthogHelpers";
import {
  Home,
  Settings as SettingsIcon,
  Gift,
  Users,
  MessageSquare,
  Bell,
  Calendar,
  BarChart3,
  Headset,
  Layout,
  Image,
  Tag,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Award,
  UserCheck,
  Shield,
  Briefcase,
  Building2,
  CreditCard,
  Receipt,
  Calculator,
  PieChart,
  Database,
  Zap,
  LogIn,
  LogOut,
  History,
  Car,
  Truck,
  AlertTriangle,
  FileInput,
  Utensils,
  FolderKanban,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Settings,
  DollarSign,
  Phone,
  Wrench,
  Trash2,
  Clock,
  MapPin,
  Video, PawPrint } from "lucide-react";

interface MenuItem {
  id: string;
  label: string;
  icon?: React.ElementType;
  path?: string;
  subItems?: MenuItem[];
}

interface SectionConfig {
  title: string;
  items: MenuItem[];
}

export const HiSocietySidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isSidebarCollapsed, setIsSidebarCollapsed, isMobileSidebarOpen, setIsMobileSidebarOpen } = useLayout();

  // Domain detection
  const hostname = window.location.hostname;
  const isCMSDomain = hostname === "ui-cms.lockated.com";
  const isFitoutDomain = hostname === "web.hisociety.lockated.com";

  // Collapsible state management
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    communication: false,
    helpdesk: false,
    home: false,
    loyalty: false,
    documents: false,
    businessDirectory: false,
    setup: true,
    setupMember: true,
    applicationSetup: true,
    accountant: true,
    configuration: true,
    reports: true,
    staffs: true,
    vehicles: true,
    smartsecureReports: true,
    smartsecureSetup: true,
    maintenance: true,
  });

  // Determine active section based on route
  const getActiveSection = (): string => {
    const path = location.pathname;

    // Define child routes for each section (routes without parent prefix)
    const loyaltyChildRoutes = [
      "claims",
      "contests",
      "wallet-management",
      "customers",
      "inventory-section",
      "members",
      "tiers",
      "rule-engine",
      "referrals",
      "lock-payments",
      "home-loan-requests",
      "demand-notes",
      "orders",
      "encash",
    ];

    const homeChildRoutes = [
      "project",
      "banner",
      "event",
      "offers",
      "broadcast",
      "press-releases",
      "faq",
    ];

    const bmsRoutePrefixes = ["/bms", "/communication", "/quarantine-tracker"];

    // Extract first segment from path
    const segments = path.split("/").filter(Boolean);
    const firstSegment = segments[0];

    // Check for Application Setup paths first - these should stay in settings
    if (
      path.startsWith("/fitout/setup") ||
      path.startsWith("/accounting/payment-terms") ||
      path.startsWith("/accounting/vendors") ||
      path.startsWith("/smartsecure/visitor-purpose") ||
      path.startsWith("/smartsecure/vehicle-type") ||
      path.startsWith("/smartsecure/material-type") ||
      path.startsWith("/incidents/setup") ||
      path.startsWith("/osr/setup")
    ) {
      return "settings";
    }

    if (path.startsWith("/hi-society-usage-dashboard")) return "usage-analytics";
    if (path.startsWith("/cms")) return "cms";
    if (
      path.startsWith("/maintenance/survey") ||
      path.startsWith("/maintenance/ticket") ||
      path.startsWith("/maintenance/task") ||
      path.startsWith("/maintenance/schedule") ||
      path.startsWith("/maintenance/service") ||
      path.startsWith("/maintenance/asset") ||
      path.startsWith("/maintenance/inventory") ||
      path.startsWith("/maintenance/amc") ||
      path.startsWith("/maintenance/audit") ||
      path.startsWith("/maintenance/waste") ||
      path.startsWith("/maintenance/vendor") ||
      path.startsWith("/maintenance/attendance")
    )
      return "maintenance";
    if (path.startsWith("/campaigns")) return "campaigns";
    if (path.startsWith("/fb")) return "fb";
    if (path.startsWith("/osr")) return "osr";
    if (path.startsWith("/fitout")) return "fitout";
    if (path.startsWith("/accounting")) return "accounting";
    if (path.startsWith("/smartsecure")) return "smartsecure";
    if (path.startsWith("/security")) return "smartsecure";
    if (path.startsWith("/safety")) return "incidents";
    if (path.startsWith("/incidents")) return "incidents";
    if (path.startsWith("/appointmentz")) return "appointmentz";
    if (path.startsWith("/settings")) return "settings";
    if (
      path.startsWith("/loyalty") ||
      loyaltyChildRoutes.includes(firstSegment)
    )
      return "loyalty";
    if (bmsRoutePrefixes.some((route) => path === route || path.startsWith(`${route}/`)))
      return "bms";
    if (
      path.startsWith("/maintenance") ||
      homeChildRoutes.includes(firstSegment)
    )
      return "home";
    return "home";
  };

  const activeSection = getActiveSection();

  // All menu configurations
  const menuConfigurations: Record<string, SectionConfig> = {
    bms: {
      title: "BMS",
      items: [
        {
          id: "communication",
          label: "Communication",
          icon: MessageSquare,
          subItems: [
            {
              id: "notice",
              label: "Notice",
              icon: Bell,
              path: "/bms/hisoc-notice-list",
            },
            {
              id: "events",
              label: "Events",
              icon: Calendar,
              path: "/bms/hisoc-event-list",
            },
            {
              id: "polls",
              label: "Polls",
              icon: BarChart3,
              path: "/communication/polls",
            },
            {
              id: "notifications",
              label: "Notifications",
              icon: Bell,
              path: "/communication/notifications",
            },
          ],
        },
        {
          id: "helpdesk",
          label: "Helpdesk",
          icon: Headset,
          subItems: [
            {
              id: "helpdesk-main",
              label: "Helpdesk",
              icon: Headset,
              path: "/bms/helpdesk",
            },
            {
              id: "communication-template",
              label: "Communication Template",
              icon: MessageSquare,
              path: "/bms/communication-template",
            },
          ],
        },
        {
          id: "feedbacks",
          label: "Feedbacks",
          icon: BarChart3,
          path: "/bms/feedbacks",
        },
        { id: "parking", label: "Parking", icon: Car, path: "/bms/parking" },
        { id: "groups", label: "Groups", icon: Users, path: "/bms/groups" },
        {
          id: "quarantine-tracker",
          label: "Quarantine Tracker",
          icon: ClipboardCheck,
          path: "/bms/quarantine-tracker",
        },
        { id: "offers-bms", label: "Offers", icon: Tag, path: "/bms/offers" },
        {
          id: "documents",
          label: "Documents",
          icon: FileText,
          subItems: [
            {
              id: "flat-related",
              label: "Flat Related",
              icon: Building2,
              path: "/bms/documents/flat-related",
            },
            {
              id: "common-files",
              label: "Common Files",
              icon: FileText,
              path: "/bms/documents/common-files",
            },
          ],
        },
        {
          id: "business-directory",
          label: "Business Directory",
          icon: Building2,
          subItems: [
            {
              id: "business-setup",
              label: "Setup",
              icon: SettingsIcon,
              path: "/bms/business-directory/setup",
            },
            {
              id: "business-list",
              label: "Business Directory",
              icon: Building2,
              path: "/bms/business-directory/list",
            },
            // {
            //   id: "public-directory",
            //   label: "Public Directory",
            //   icon: Phone,
            //   path: "/bms/business-directory/public-directory",
            // },
            // {
            //   id: "quick-call-icons",
            //   label: "Quick Call Icons",
            //   icon: SettingsIcon,
            //   path: "/bms/business-directory/quick-call-icons",
            // },
          ],
        },
        {
          id: "call-directory",
          label: "Call Directory",
          icon: Phone,
          path: "/bms/call-directory",
        },
        { id: "mis", label: "MIS", icon: BarChart3, path: "/bms/mis" },
        {
          id: "helpdesk-report",
          label: "Helpdesk Report",
          icon: BarChart3,
          path: "/bms/helpdesk-report",
        },
        // {
        //   id: "invoice-report",
        //   label: "Invoice Report",
        //   icon: BarChart3,
        //   path: "/bms/invoice-report",
        // },
      ],
    },
    home: {
      title: "Home",
      items: [
        {
          id: "project",
          label: "Project",
          icon: Layout,
          path: "/maintenance/project-details-list",
        },
        {
          id: "banner",
          label: "Banner",
          icon: Image,
          path: "/maintenance/banner-list",
        },
        {
          id: "event",
          label: "Event",
          icon: Calendar,
          path: "/maintenance/event-list",
        },
        {
          id: "offers",
          label: "Offers",
          icon: Gift,
          path: "/maintenance/offers-list",
        },
        {
          id: "broadcast",
          label: "Broadcast",
          icon: MessageSquare,
          path: "/maintenance/noticeboard-list",
        },
        {
          id: "press-releases",
          label: "Press Releases",
          icon: FileText,
          path: "/maintenance/press-releases-list",
        },
        {
          id: "usage-analytics",
          label: "Usage Analytics",
          icon: BarChart3,
          path: "/hi-society-usage-dashboard",
        },
        {
          id: "faq",
          label: "FAQ",
          icon: HelpCircle,
          path: "/maintenance/faq-list",
        },
      ],
    },
    maintenance: {
      title: "Maintenance",
      items: [
        {
          id: "survey",
          label: "Survey",
          icon: Wrench,
          subItems: [
            {
              id: "survey-mapping",
              label: "Survey Configuration",
              icon: FileText,
              path: "/maintenance/survey/mapping",
            },
            {
              id: "survey-response",
              label: "Response",
              icon: FileText,
              path: "/maintenance/survey/response",
            },
          ],
        },
      ],
    },
    loyalty: {
      title: "",
      items: [
        {
          id: "loyalty",
          label: "Loyalty",
          subItems: [
            {
              id: "loyalty-dashboard",
              label: "Dashboard",
              icon: LayoutDashboard,
              path: "/loyalty/home-dashboard",
            },
            {
              id: "loyalty-details-dashboard",
              label: "Programme Details",
              icon: LayoutDashboard,
              path: "/loyalty/details-dashboard",
            },
            {
              id: "wallet-management",
              label: "Wallet Management",
              icon: Database,
              path: "/loyalty/wallet-management",
            },
            // {
            //   id: "encashment",
            //   label: "Encashment",
            //   icon: DollarSign,
            //   subItems: [
            //     // Encashment Config lives only in AdminSidebar (ops-console) now.
            //     {
            //       id: "encashment-requests",
            //       label: "Encashment Requests",
            //       icon: FileText,
            //       path: "/loyalty/encashment/requests",
            //     },
            //     {
            //       id: "encashment-kyc-requests",
            //       label: "KYC Requests",
            //       icon: UserCheck,
            //       path: "/loyalty/encashment/kyc-requests",
            //     },
            //   ],
            // },
            {
              // Own page (LoyaltyEncashmentRequestsPage), separate from the
              // ops-console EncashmentRequestsPage the commented block above
              // used to point at — uses mark_successful/cancel, not
              // lockated_approve/lockated_reject.
              id: "loyalty-encashment-requests",
              label: "Encashment Requests",
              icon: FileText,
              path: "/loyalty/encashment-requests",
            },
            {
              id: "loyalty-customers",
              label: "Customers",
              icon: Users,
              path: "/loyalty/customers",
            },
            {
              id: "aggregator-inventory",
              label: "Aggregator Inventory",
              icon: Database,
              path: "/loyalty/aggregator-inventory",
            },
            {
              id: "loyalty-inventory",
              label: "Inventory Section",
              icon: Database,
              path: "/loyalty/inventory-section",
            },
            {
              id: "redemptions",
              label: "Redemption Report",
              icon: BarChart3,
              path: "/loyalty/redemption-report",
            },
            {
              id: "billing-invoices",
              label: "Billing Invoices",
              icon: FileText,
              path: "/loyalty/billing-invoices",
            },
            {
              id: "loyalty-tiers",
              label: "Tiers",
              icon: Award,
              path: "/loyalty/loyalty-tiers-list",
            },
            {
              id: "orders",
              label: "Orders",
              icon: Briefcase,
              path: "/loyalty/orders-list",
            },
            {
              id: "Contest",
              label: "Contest",
              icon: Briefcase,
              path: "/contests",
            },
            {
              id: "Claims",
              label: "Claims",
              icon: FileText,
              path: "/claims",
            },
          ],
        },
        {
          id: "offers",
          label: "Offers",
          subItems: [
            {
              id: "offers-list",
              label: "Offers List",
              icon: Gift,
              path: "/loyalty/offers-list",
            },
          ],
        },
        {
          id: "event",
          label: "Events",
          subItems: [
            {
              id: "events-list",
              label: "Events List",
              icon: Calendar,
              path: "/loyalty/event-list",
            },
          ],
        },
      ],
    },
    cms: {
      title: "CMS",
      items: [
        {
          id: "facility-bookings",
          label: "Facility Bookings",
          icon: Calendar,
          path: "/cms/facility-bookings",
        },
        {
          id: "club-members",
          label: "Club Members",
          icon: Users,
          path: "/cms/club-members",
        },
        {
          id: "payments",
          label: "Payments",
          icon: CreditCard,
          path: "/cms/payments",
        },
        {
          id: "setup",
          label: "Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "facility-setup",
              label: "Facility Setup",
              icon: SettingsIcon,
              path: "/cms/facility-setup",
            },
            { id: "rules", label: "Rules", icon: FileText, path: "/cms/rules" },
            {
              id: "payment-plan-setup",
              label: "Payment Plan Setup",
              icon: FileText,
              path: "/cms/payment-plan-setup",
            },
            {
              id: "membership-plan-setup",
              label: "Membership Plan Setup",
              icon: FileText,
              path: "/cms/membership-plan-setup",
            },
          ],
        },
      ],
    },
    campaigns: {
      title: "Campaigns",
      items: [
        {
          id: "referrals",
          label: "Referrals",
          icon: Gift,
          path: "/campaigns/referrals",
        },
        {
          id: "referral-setup",
          label: "Referral Setup",
          icon: SettingsIcon,
          path: "/campaigns/referral-setup",
        },
        {
          id: "other-project",
          label: "Other Project",
          icon: FolderKanban,
          path: "/campaigns/other-project",
        },
      ],
    },
    fitout: {
      title: "Fitout",
      items: [
        {
          id: "fitout-requests",
          label: "Fitout Requests",
          icon: Home,
          path: "/fitout/requests",
        },
        {
          id: "fitout-checklists",
          label: "Fitout Checklists",
          icon: ClipboardCheck,
          path: "/fitout/checklists",
        },
        {
          id: "fitout-deviations",
          label: "Fitout Deviations",
          icon: AlertTriangle,
          path: "/fitout/deviations",
        },
        {
          id: "fitout-report",
          label: "Fitout Report",
          icon: FileText,
          path: "/fitout/report",
        },
      ],
    },
    accounting: {
      title: "Accounting",
      items: [
        {
          id: "dashboard",
          label: "Dashboard",
          icon: LayoutDashboard,
          path: "/accounting/dashboard",
        },
        {
          id: "accountant",
          label: "Accountant",
          icon: Users,
          subItems: [
            {
              id: "chart-of-accounts",
              label: "Chart of Accounts",
              icon: PieChart,
              path: "/accounting/chart-of-accounts",
            },
            {
              id: "subgroup-setup",
              label: "SubGroup Setup",
              icon: FileText,
              path: "/accounting/subgroup-setup",
            },
            {
              id: "opening-balances",
              label: "Opening Balances",
              icon: FileText,
              path: "/accounting/opening-balances",
            },
            {
              id: "tax-setup",
              label: "Tax Setup",
              icon: Calculator,
              path: "/accounting/tax-setup",
            },
            {
              id: "cost-center",
              label: "Cost Center",
              icon: Calculator,
              path: "/accounting/cost-center",
            },
          ],
        },

        {
          id: "transactions",
          label: "Transactions",
          icon: CreditCard,
          path: "/accounting/transactions",
        },
        {
          id: "invoices",
          label: "Invoices",
          icon: FileText,
          path: "/accounting/invoices",
        },
        {
          id: "receipts",
          label: "Receipts",
          icon: Receipt,
          path: "/accounting/receipts",
        },
        {
          id: "configuration",
          label: "Configuration",
          icon: BarChart3,
          subItems: [
            {
              id: "charges",
              label: "Charges",
              icon: PieChart,
              path: "/accounting/charges",
            },
            {
              id: "bill-cycles",
              label: "Bill Cycles",
              icon: FileText,
              path: "/accounting/bill-cycles",
            },
            {
              id: "units-bill-cycle-mapping",
              label: "Units & Bill Cycle Mapping",
              icon: Database,
              path: "/accounting/units-bill-cycle-mapping",
            },
            // {
            //   id: "charge-calculations",
            //   label: "Charge Calculations",
            //   icon: Database,
            //   path: "/accounting/charge-calculations",
            // },
          ],
        },
        {
          id: "custom-settings",
          label: "Custom Settings",
          icon: FileText,
          subItems: [
            {
              id: "custom-settings-invoices",
              label: "Invoices",
              icon: FileText,
              path: "/accounting/custom-settings/invoices",
            },
            {
              id: "custom-settings-receipts",
              label: "Receipts",
              icon: FileText,
              path: "/accounting/custom-settings/receipts",
            },
          ],
        },
        {
          id: "reports",
          label: "Reports",
          icon: BarChart3,
          subItems: [
            {
              id: "balance-sheet",
              label: "Balance Sheet",
              icon: FileText,
              path: "/accounting/balance-sheet",
            },
            {
              id: "profit-loss",
              label: "Profit & Loss",
              icon: PieChart,
              path: "/accounting/profit-loss",
            },
            {
              id: "gst-payable",
              label: "GST Payable",
              icon: PieChart,
              path: "/accounting/gst-payable",
            },
            {
              id: "gst-receivable",
              label: "GST Receivable",
              icon: Database,
              path: "/accounting/gst-receivable",
            },
            {
              id: "tax-summary",
              label: "Tax Summary",
              icon: Database,
              path: "/accounting/tax-summary",
            },
          ],
        },
        {
          id: "invoices-report",
          label: "Invoices Report",
          icon: FileText,
          path: "/accounting/invoices-report",
        },
        {
          id: "download-report",
          label: "Download Report",
          icon: FileText,
          path: "/accounting/download-report",
        },
        // {
        //   id: "invoice-creation",
        //   label: "Invoice Creation",
        //   icon: FileText,
        //   path: "/accounting/invoice-creation",
        // },
      ],
    },
    smartsecure: {
      title: "SmartSecure",
      items: [
        // {
        //   id: "visitor-in",
        //   label: "Visitor In",
        //   icon: LogIn,
        //   path: "/smartsecure/visitor-in",
        // },
        // {
        //   id: "visitor-out",
        //   label: "Visitor Out",
        //   icon: LogOut,
        //   path: "/smartsecure/visitor-out",
        // },
        // {
        //   id: "visitor-history",
        //   label: "Visitors",
        //   icon: History,
        //   path: "/smartsecure/visitor-history",
        // },
        {
          id: "visitors",
          label: "Visitors",
          icon: Users,
          subItems: [
            {
              id: "visitor-in",
              label: "Visitor In",
              icon: LogIn,
              path: "/smartsecure/visitor-in",
            },
            {
              id: "visitor-out",
              label: "Visitor Out",
              icon: LogOut,
              path: "/smartsecure/visitor-out",
            },
            {
              id: "visitor-history-sub",
              label: "Visitor History",
              icon: History,
              path: "/smartsecure/visitor-history-list",
            },
          ],
        },
        {
          id: "staffs",
          label: "Staffs",
          icon: Users,
          subItems: [
            {
              id: "staff-all",
              label: "Staff All",
              icon: LogIn,
              path: "/smartsecure/staff-all",
            },
            {
              id: "staff-in",
              label: "Staff In",
              icon: LogIn,
              path: "/smartsecure/staff-in",
            },
            {
              id: "staff-out",
              label: "Staff Out",
              icon: LogOut,
              path: "/smartsecure/staffs/out",
            },
            {
              id: "staff-history",
              label: "Staff History",
              icon: History,
              path: "/smartsecure/staffs/history",
            },
          ],
        },
        {
          id: "vehicles",
          label: "Vehicles",
          icon: Car,
          subItems: [
            // {
            //   id: "vehicle-in",
            //   label: "Vehicle In",
            //   icon: LogIn,
            //   path: "/smartsecure/vehicles/in",
            // },
            {
              id: "vehicle-out",
              label: "Vehicle Out",
              icon: LogOut,
              path: "/smartsecure/vehicles/out",
            },
            {
              id: "vehicle-history",
              label: "Vehicle History",
              icon: History,
              path: "/smartsecure/vehicles/in-history",
            },
          ],
        },
        {
          id: "smartsecure-reports",
          label: "Reports",
          icon: BarChart3,
          subItems: [
            {
              id: "visitor-report",
              label: "Visitor Report",
              icon: FileText,
              path: "/smartsecure/visitor-report",
            },
            {
              id: "staff-report",
              label: "Staff Report",
              icon: FileText,
              path: "/smartsecure/staff-report",
            },
            {
              id: "vehicle-report",
              label: "Member Vehicles",
              icon: FileText,
              path: "/smartsecure/vehicle-report",
            },
            {
              id: "material-report",
              label: "Guest Vehicles",
              icon: FileText,
              path: "/smartsecure/material-report",
            },
          ],
        },
        {
          id: "patrolling",
          label: "Patrolling",
          icon: MapPin,
          subItems: [
            {
              id: "petrolling",
              label: "Patrolling Info",
              icon: MapPin,
              path: "/smartsecure/petrolling",
            },
            {
              id: "patrolling-response",
              label: "Patrolling Response",
              icon: FileText,
              path: "/smartsecure/patrolling-response",
            },
          ],
        },
        {
          id: "shift",
          label: "Shift",
          icon: Clock,
          path: "/smartsecure/shift",
        },
        {
          id: "roster",
          label: "Roster",
          icon: Calendar,
          path: "/smartsecure/roster",
        },
        // {
        //   id: "patrolling",
        //   label: "Patrolling",
        //   icon: BarChart3,
        //   subItems: [
        //     {
        //       id: "patrolling-info",
        //       label: "Patrolling Info",
        //       icon: FileText,
        //       path: "/smartsecure/patrolling-info",
        //     },
        //     {
        //       id: "response",
        //       label: "Response",
        //       icon: FileText,
        //       path: "/smartsecure/response",
        //     },
        //   ],
        // },
        {
          id: "setup",
          label: "Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "general",
              label: "General",
              icon: FileText,
              path: "/smartsecure/setup/general",
            },
            {
              id: "visitor-parking",
              label: "Visitor Parking",
              icon: Car,
              path: "/smartsecure/setup/visitor-parking",
            },
            {
              id: "support-staff",
              label: "Support Staff",
              icon: Users,
              path: "/smartsecure/setup/support-staff",
            },
          ],
        },
      ],
    },
    incidents: {
      title: "Incidents",
      items: [
        {
          id: "incidents",
          label: "Incidents",
          icon: AlertTriangle,
          path: "/incidents/incidents",
        },
        {
          id: "design-inputs",
          label: "Design Inputs",
          icon: FileInput,
          path: "/incidents/design-inputs",
        },
      ],
    },
    fb: {
      title: "F & B",
      items: [
        {
          id: "restaurants",
          label: "Restaurants",
          icon: Utensils,
          path: "/fb/restaurants",
        },
        {
          id: "notifications",
          label: "Notifications",
          icon: Bell,
          path: "/fb/notifications",
        },
      ],
    },
    appointmentz: {
      title: "Appointmentz",
      items: [
        {
          id: "request",
          label: "Request",
          icon: Calendar,
          path: "/appointmentz/request",
        },
        // {
        //   id: "site-visit-requests",
        //   label: "Site Visit Requests",
        //   icon: Calendar,
        //   path: "/appointmentz/site-scheduling",
        // },
        {
          id: "virtual-requests",
          label: "virtual Requests",
          icon: Video,
          path: "/appointmentz/virtual-requests",
        },
        {
          id: "manage-flats",
          label: "Manage Flats",
          icon: Building2,
          path: "/appointmentz/manage-flats",
        },
        {
          id: "setup",
          label: "Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "rm-cs-config",
              label: "RM/CS Configuration",
              icon: SettingsIcon,
              path: "/appointmentz/rm-config",
            },
            {
              id: "slots-config",
              label: "Slots Configuration",
              icon: SettingsIcon,
              path: "/appointmentz/slots-config",
            },
            {
              id: "block-days-config",
              label: "Block Days Configuration",
              icon: SettingsIcon,
              path: "/appointmentz/block-days-config",
            },
            {
              id: "email-config",
              label: "Email Configuration",
              icon: SettingsIcon,
              path: "/appointmentz/email-config",
            },
          ],
        },
      ],
    },
    osr: {
      title: "OSR",
      items: [
        {
          id: "manage-bookings",
          label: "Manage Bookings",
          icon: Calendar,
          path: "/osr/manage-bookings",
        },
      ],
    },
    settings: {
      title: "Settings",
      items: [
        {
          id: "setup",
          label: "Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "special-users",
              label: "Special Users Category",
              icon: Users,
              path: "/settings/special-users-category",
            },
            {
              id: "manage-users",
              label: "Manage Users",
              icon: Users,
              path: "/settings/manage-users",
            },
            {
              id: "pets",
              label: "Pets",
              icon: PawPrint,
              path: "/settings/pets",
            },
            {
              id: "kyc-details",
              label: "KYC Details",
              icon: FileText,
              path: "/settings/kyc-details",
            },
            {
              id: "manage-flats",
              label: "Manage Flats",
              icon: Building2,
              path: "/settings/manage-flats",
            },
             {
      id: "user-vehicles",
      label: "User Vehicle",
      icon: Car,
      path: "/settings/user-vehicles",
    },
            // {
            //   id: "helpdesk-setup",
            //   label: "Helpdesk Setup",
            //   icon: Headset,
            //   path: "/settings/helpdesk-setup",
            // },
          ],
        },
        {
          id: "setup-member",
          label: "Setup Member",
          icon: Users,
          subItems: [
            {
              id: "template-list",
              label: "Template",
              icon: FileText,
              path: "/settings/template-list",
            },
            {
              id: "groups",
              label: "Groups",
              icon: Users,
              path: "/settings/groups-list",
            },
            {
              id: "property-type-list",
              label: "Property Types",
              icon: Home,
              path: "/settings/property-type-list",
            },
            {
              id: "project-building-type-list",
              label: "Project Building",
              icon: Building2,
              path: "/settings/project-building-type-list",
            },
            {
              id: "construction-status-list",
              label: "Construction Status",
              icon: BarChart3,
              path: "/settings/construction-status-list",
            },
            {
              id: "project-configuration-list",
              label: "Project Config",
              icon: SettingsIcon,
              path: "/settings/project-configuration-list",
            },
            {
              id: "amenities-list",
              label: "Amenities",
              icon: Gift,
              path: "/settings/amenities-list",
            },
            {
              id: "connectivity-type-list",
              label: "Connectivity Type",
              icon: Calendar,
              path: "/settings/connectivity-type-list",
            },
            {
              id: "faq-category-list",
              label: "FAQ Category",
              icon: HelpCircle,
              path: "/settings/faq-category-list",
            },
            {
              id: "faq-subcategory-list",
              label: "FAQ SubCategory",
              icon: HelpCircle,
              path: "/settings/faq-subcategory-list",
            },
            {
              id: "image-configuration-list",
              label: "Image Configuration",
              icon: HelpCircle,
              path: "/settings/image-config-list",
            },
            {
              id: "pricing-rule-list",
              label: "Pricing Rules",
              icon: Tag,
              path: "/settings/pricing-rule-list",
            },
            {
              id: "customer-pricing-rule-list",
              label: "Customer Pricing Rules",
              icon: Tag,
              path: "/settings/customer-pricing-rule-list",
            },
            {
              id: "wallet-topup",
              label: "Wallet Top-up",
              icon: CreditCard,
              path: "/settings/wallet-topup",
            },
            {
              id: "threshold-alerts",
              label: "Threshold Alerts",
              icon: CreditCard,
              path: "/settings/threshold-alerts",
            },
            {
              id: "generic-categories",
              label: "Generic Categories",
              icon: CreditCard,
              path: "/settings/generic-categories",
            },
            {
              id: "ways-to-earn",
              label: "Ways to Earn",
              icon: CreditCard,
              path: "/settings/ways-to-earn",
            },
            {
              id: "brand-partners-config",
              label: "Brand Partners Config",
              icon: CreditCard,
              path: "/settings/brand-partners-config",
            },
          ],
        },
        {
          id: "application-setup",
          label: "Application Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "referral-setup",
              label: "Referral Setup",
              icon: Gift,
              path: "/campaigns/referral-setup",
            },
            {
              id: "fitout-setup",
              label: "Fitout Setup",
              icon: Home,
              path: "/fitout/setup",
            },
            {
              id: "approval-matrix",
              label: "Approval Matrix",
              icon: Home,
              path: "/settings/approval-matrix",
            },
            {
              id: "tax-setup",
              label: "Tax Setup",
              icon: Calculator,
              path: "/accounting/tax-setup",
            },
            {
              id: "payment-terms",
              label: "Payment Terms",
              icon: Calendar,
              path: "/accounting/payment-terms",
            },
            {
              id: "vendors",
              label: "Vendors",
              icon: Users,
              path: "/accounting/vendors",
            },
            {
              id: "smartsecure-setup",
              label: "SmartSecure Setup",
              icon: SettingsIcon,
              subItems: [
                {
                  id: "visitor-purpose",
                  label: "Visitor Purpose",
                  icon: SettingsIcon,
                  path: "/smartsecure/visitor-purpose",
                },
                {
                  id: "vehicle-type",
                  label: "Vehicle Type",
                  icon: Car,
                  path: "/smartsecure/vehicle-type",
                },
                {
                  id: "material-type",
                  label: "Material Type",
                  icon: Truck,
                  path: "/smartsecure/material-type",
                },
              ],
            },
            {
              id: "incidents-setup",
              label: "Incidents Setup",
              icon: AlertTriangle,
              path: "/settings/safety/incident",
            },
            // {
            //   id: "osr-setup",
            //   label: "OSR Setup",
            //   icon: Calendar,
            //   path: "/osr/setup",
            // },
            {
              id: "ticket-management",
              label: "Ticket Management",
              icon: Headset,
              subItems: [
                {
                  id: "ticket-setup",
                  label: "Setup",
                  icon: SettingsIcon,
                  path: "/settings/ticket-management/setup",
                },
                {
                  id: "escalation-matrix",
                  label: "Escalation Matrix",
                  icon: AlertTriangle,
                  path: "/settings/ticket-management/escalation-matrix",
                },
                {
                  id: "cost-approval",
                  label: "Cost Approval",
                  icon: DollarSign,
                  path: "/settings/ticket-management/cost-approval",
                },
              ],
            },
          ],
        },
        {
          id: "ticket-management",
          label: "Ticket Management",
          icon: SettingsIcon,
          subItems: [
            {
              id: "ticket-setup",
              label: "Ticket Setup",
              icon: AlertTriangle,
              path: "/settings/ticket-management/setup",
            },
            {
              id: "escalation-matrix",
              label: "Escalation Matrix",
              icon: AlertTriangle,
              path: "/settings/ticket-management/escalation-matrix",
            },
            // {
            //   id: "cost-approval",
            //   label: "Cost Approval",
            //   icon: DollarSign,
            //   path: "/settings/ticket-management/cost-approval",
            // },
            {
              id: "vendor-setup",
              label: "Vendor Setup",
              icon: DollarSign,
              path: "/settings/ticket-management/vendor-setup",
            },
          ],
        },
         {
          id: "email-templates",
          label: "Email Templates",
          icon: FileText,
          path: "/settings/email-templates",
        },
        {
          id: "question-bank",
          label: "Question Bank",
          icon: FileText,
          path: "/settings/survey/list",
        },
        {
          id: "sync-visitor",
          label: "General Settings",
          icon: FileText,
          path: "/settings/general-settings",
        },
        {
          id: "osr-setup",
          label: "OSR Setup",
          icon: SettingsIcon,
          subItems: [
            {
              id: "setup",
              label: "Setup",
              icon: AlertTriangle,
              path: "/settings/osr-setup/setup",
            },
            {
              id: "schedule",
              label: "Schedule",
              icon: AlertTriangle,
              path: "/settings/osr-setup/schedule",
            },
            {
              id: "assign-escalation",
              label: "Assign & Escalation Setup",
              icon: AlertTriangle,
              path: "/settings/osr-setup/assign-escalation",
            },
            // {
            //   id: "cost-approval",
            //   label: "Cost Approval",
            //   icon: DollarSign,
            //   path: "/settings/ticket-management/cost-approval",
            // },
            {
              id: "setup-rule",
              label: "Setup Rules",
              icon: DollarSign,
              path: "/settings/osr-setup/setup-rule",
            },
          ],
        },
      ],
    },
    "usage-analytics": {
      title: "Usage Analytics",
      items: [
        {
          id: "usage-analytics-dashboard",
          label: "Usage Analytics",
          icon: BarChart3,
          path: "/hi-society-usage-dashboard",
        },
      ],
    },
  };

  // Get current menu items based on active section
  const currentConfig = menuConfigurations[activeSection] || {
    title: "",
    items: [],
  };

  // Toggle section expansion
  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  // Check if path is active
  const isActive = (path?: string) =>
    isSidebarPathActive(location.pathname, path);

  const handleNavigation = (path: string, navState?: Record<string, any>) => {
    setIsMobileSidebarOpen(false);
    startTransition(() => {
      navigate(path, { state: navState });
    });
  };

  // Render menu item
  const renderMenuItem = (
    item: MenuItem,
    level: number = 0,
    showCollapsed: boolean = isSidebarCollapsed
  ): React.ReactNode => {
    const hasSubItems = item.subItems && item.subItems.length > 0;
    const isExpanded = expandedSections[item.id] || false;
    const Icon = item.icon;
    const active = isActive(item.path);

    const isLoyaltyMaintenancePath = (p?: string) =>
      !!p &&
      (p.startsWith("/maintenance/event-list") ||
        p.startsWith("/maintenance/offers-list")) &&
      activeSection === "loyalty";

    // collapsed view -> when navigating to firstSubItem
    // const navState =
    //   firstSubItem.path === "/maintenance/event-list" && activeSection === "loyalty"
    //     ? { fromSection: "loyalty" }
    //     : undefined;
    // handleNavigation(firstSubItem.path, navState);

    // // expanded main item (no subItems)
    // const navState = item.path === "/maintenance/event-list" && activeSection === "loyalty"
    //   ? { fromSection: "loyalty" }
    //   : undefined;
    // handleNavigation(item.path, navState);

    // // sub-item click
    // const navState = subItem.path === "/maintenance/event-list" && activeSection === "loyalty"
    //   ? { fromSection: "loyalty" }
    //   : undefined;
    // handleNavigation(subItem.path, navState);

    if (showCollapsed) {
      // Collapsed view - show only icons
      return (
        <div key={item.id}>
          <button
            onClick={() => {
              if (hasSubItems) {
                const firstSubItem = item.subItems![0];
                if (firstSubItem.path) {
                  trackSidebarClick(firstSubItem.label, currentConfig.title, firstSubItem.path, true, item.label);
                  handleNavigation(
                    firstSubItem.path,
                    isLoyaltyMaintenancePath(firstSubItem.path)
                      ? { fromSection: "loyalty" }
                      : undefined
                  );
                }
              } else if (item.path) {
                trackSidebarClick(item.label, currentConfig.title, item.path, false);
                handleNavigation(
                  item.path,
                  isLoyaltyMaintenancePath(item.path)
                    ? { fromSection: "loyalty" }
                    : undefined
                );
              }
            }}
            className="flex items-center justify-center w-full p-2 rounded-lg text-sm font-medium transition-colors hover:bg-[#DBC2A9] relative overflow-hidden text-[#1a1a1a]"
            title={item.label}
          >
            {active && (
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C72030]" />
            )}
            {Icon ? (
              <Icon className="w-5 h-5 flex-shrink-0 text-[#1a1a1a]" />
            ) : (
              <span className="text-[10px] font-bold uppercase">
                {item.label.substring(0, 2)}
              </span>
            )}
          </button>
        </div>
      );
    }

    // Expanded view
    const isHeaderStyle = !Icon;
    const buttonClass = isHeaderStyle
      ? "flex items-center gap-3 w-full px-2 py-2 text-sm font-medium text-[#1a1a1a] opacity-70 uppercase tracking-wide hover:opacity-100 transition-opacity"
      : "flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-[#DBC2A9] relative overflow-hidden text-[#1a1a1a]";

    return (
      <div key={item.id} className={isHeaderStyle ? "mb-1" : ""}>
        <button
          onClick={() => {
            if (hasSubItems) {
              toggleSection(item.id);
            } else if (item.path) {
              trackSidebarClick(item.label, currentConfig.title, item.path, false);
              handleNavigation(
                item.path,
                isLoyaltyMaintenancePath(item.path)
                  ? { fromSection: "loyalty" }
                  : undefined
              );
            }
          }}
          className={buttonClass}
        >
          {active && !isHeaderStyle && (
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C72030]" />
          )}
          {Icon && <Icon className="w-5 h-5 flex-shrink-0 text-[#1a1a1a]" />}
          <span className="truncate flex-1 text-left">{item.label}</span>
          {hasSubItems &&
            (isExpanded ? (
              <ChevronDown className="w-4 h-4 flex-shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 flex-shrink-0" />
            ))}
        </button>

        {/* Render sub-items (recursive, so a sub-item can itself have its own subItems) */}
        {hasSubItems && isExpanded && (
          <div className="ml-4 mt-1 space-y-1">
            {item.subItems!.map((subItem) => {
              if (subItem.subItems && subItem.subItems.length > 0) {
                return renderMenuItem(subItem, level + 1, false);
              }

              const subActive = isActive(subItem.path);
              const SubIcon = subItem.icon;

              return (
                <button
                  key={subItem.id}
                  // inside sub-item click
                  onClick={() => {
                    if (subItem.path) {
                      trackSidebarClick(subItem.label, currentConfig.title, subItem.path, true, item.label);
                      handleNavigation(
                        subItem.path,
                        isLoyaltyMaintenancePath(subItem.path)
                          ? { fromSection: "loyalty" }
                          : undefined
                      );
                    }
                  }}
                  className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-[#DBC2A9] relative overflow-hidden text-[#1a1a1a]"
                >
                  {subActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C72030]" />
                  )}
                  {SubIcon && (
                    <SubIcon className="w-4 h-4 flex-shrink-0 text-[#1a1a1a]" />
                  )}
                  <span className="truncate">{subItem.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // Don't render if no items
  if (currentConfig.items.length === 0) {
    return null;
  }

  // On mobile (sidebar open as overlay), always show expanded regardless of isSidebarCollapsed
  const showCollapsed = isSidebarCollapsed && !isMobileSidebarOpen;

  return (
    <div
      className={`${showCollapsed ? "w-16" : "w-64"
        } bg-[#f6f4ee] border-r border-[#D5DbDB] fixed left-0 top-0 overflow-y-auto transition-all duration-300 z-40
        ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      style={{ top: "4rem", height: "calc(100% - 4rem)" }}
    >
      <div className={`${showCollapsed ? "px-2 py-2" : "p-2"}`}>
        {/* Collapse Button — hidden on mobile */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="hidden md:block absolute right-2 top-2 p-1 rounded-md hover:bg-[#DBC2A9] z-10"
        >
          {showCollapsed ? (
            <div className="flex justify-center items-center w-8 h-8 bg-[#f6f4ee] border border-[#e5e1d8] mx-auto">
              <ChevronRight className="w-4 h-4" />
            </div>
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        {/* Spacer */}
        <div className="w-full h-4 bg-[#f6f4ee] border-[#e5e1d8] mb-2 mt-4" />

        {/* Header */}
        {!showCollapsed && currentConfig.title && (
          <div className="mb-4">
            <h3 className="text-sm font-medium text-[#1a1a1a] opacity-70 uppercase tracking-wide">
              {currentConfig.title}
            </h3>
          </div>
        )}

        {/* Menu */}
        <nav className="space-y-2">
          {currentConfig.items.map((item) => renderMenuItem(item, 0, showCollapsed))}
        </nav>
      </div>
    </div>
  );
};

export default HiSocietySidebar;
