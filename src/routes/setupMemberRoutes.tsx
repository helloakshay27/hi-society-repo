import { Navigate, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import ProjectConfigEdit from "@/pages/ProjectConfigEdit";
import LockFunctionEdit from "@/pages/LockFunctionEdit";
import EventDetails from "@/pages/EventDetails";
import { BookingSetupClubDashboard } from "@/pages/ClubManagement/AmenityBookingSetupClub";
import { AddBookingSetupClubPage } from "@/pages/ClubManagement/AmenityBookingSetupClubAdd";
import { BookingSetupDetailClubPage } from "@/pages/ClubManagement/AmenityBookingSetupClubDetails";
import { EditBookingSetupClubPage } from "@/pages/ClubManagement/AmenityBookingSetupClubEdit";

import { LoyaltyDashboard } from "@/pages/LoyaltyDashboard";
import { LoyaltyDashboardNew } from "@/pages/LoyaltyDashboardNew";
import LoyaltyDashboardHtml from "@/pages/LoyaltyDashboardHtml";
import { LoyaltyRuleEngine } from "@/pages/LoyaltyRuleEngine";
import WalletManagement from "@/pages/WalletManagement";
import { LoyaltyCustomers } from "@/pages/LoyaltyCustomers";
import { LoyaltyCustomerDetails } from "@/pages/LoyaltyCustomerDetails";
import { LoyaltyInventorySection } from "@/pages/LoyaltyInventorySection";
import { LoyaltyInventoryDetails } from "@/pages/LoyaltyInventoryDetails";
import { CustomerPricingRuleList } from "@/pages/CustomerPricingRuleList";
import { TicketDashboard } from "@/TicketDashboardbackup";
const VendorSetupPage = lazy(() => import("@/pages/VendorSetupPage"));
const VendorSetupDetailsPage = lazy(
  () => import("@/pages/VendorSetupDetailsPage")
);
import CRMGroupsPage from "@/pages/CRMGroupsPage";
// import { VisitorsDashboard } from "@/pages/VisitorsDashboard";
import { HiSocGroupsPage } from "@/pages/HiSocGroupsPage";
import HiSocGroupDetailsPage from "@/pages/HiSocGroupDetailsPage";
import { PatrollingDashboard } from "@/pages/PatrollingDashboard";
import { PatrollingResponsePage } from "@/pages/PatrollingResponsePage";
import { StaffsDashboard } from "@/pages/StaffsDashboard";
import { RosterCreatePage } from "@/pages/RosterCreatePage";
import { RosterDetailPage } from "@/pages/RosterDetailPage";
import { RosterEditPage } from "@/pages/RosterEditPage";
import HiSocEventCreate from "@/pages/HiSocEventCreate";
import HiSocEventEdit from "@/pages/HiSocEventEdit";
import HiSocEventList from "@/pages/HiSocEventList";
import HiSocEventDetails from "@/pages/HiSocEventDetails";
import HiSocNoticeList from "@/pages/HiSocNoticeList";
import HiSocNoticeCreate from "@/pages/HiSocNoticeCreate";
import HiSocNoticeDetails from "@/pages/HiSocNoticeDetails";
import HiSocNoticeEdit from "@/pages/HiSocNoticeEdit";
import ContestListPage from "@/pages/ContestListPage";
import CreateContestPage from "@/pages/CreateContestPage";
import EditContestPage from "@/pages/EditContestPage";
import ContestDetailsPage from "@/pages/ContestDetailsPage";
import { AddStaffPage } from "@/pages/AddStaffPage";
import ApprovalMatrixSetupPage from "@/pages/settings/ApprovalMatrixSetupPage";
import Claims from "@/pages/Claims";
import ClaimsDetails from "@/pages/ClaimsDetails";
// import LoyaltyEventCreate from "@/pages/LoyaltyEventCreate";
// import LoyaltyEventEdit from "@/pages/LoyaltyEventEdit";
// import LoyaltyAddOfferPage from "@/pages/LoyaltyAddOfferPage";
import LoyaltyOfferViewPage from "@/pages/LoyaltyOfferViewPage";
import { AddMembershipPlanPage } from "@/pages/AddMembershipPlanPage";
import { EditMembershipPlanPage } from "@/pages/EditMembershipPlanPage";

const ViewUserPage = lazy(() => import("@/pages/ViewUserPage"));
const BroadcastCreate = lazy(() => import("@/pages/BroadcastCreate"));
const NewTier = lazy(() => import("@/pages/NewTier"));
const TierDetails = lazy(() => import("@/pages/TierDetails"));
const DepartmentCreate = lazy(() => import("@/pages/DepartmentCreate"));
const DepartmentList = lazy(() => import("@/pages/DepartmentList"));
const ProjectBuildingType = lazy(() => import("@/pages/ProjectBuildingType"));
const ProjectBuildingTypeEdit = lazy(
  () => import("@/pages/ProjectBuildingTypeEdit")
);
const ProjectBuildingTypeList = lazy(
  () => import("@/pages/ProjectBuildingTypeList")
);
const PlusServicesList = lazy(() => import("@/pages/PlusServiceList"));
const PlusServicesCreate = lazy(() => import("@/pages/PlusServiceCreate"));
const EditAmenities = lazy(() => import("@/pages/EditAmenities"));
const ConnectivityTypeList = lazy(() => import("@/pages/ConnectivityTypeList"));
const ConnectivityTypeCreate = lazy(
  () => import("@/pages/ConnectivityTypeCreate")
);
const ConnectivityTypeEdit = lazy(() => import("@/pages/ConnectivityTypeEdit"));

// Lazy load all setup member pages
const AddMISPage = lazy(() => import("@/pages/AddMISPage"));
const PricingRuleList = lazy(() => import("@/pages/PricingRuleList"));
const AddPricingRulePage = lazy(() => import("@/pages/PricingRuleCreate"));
const PricingRuleEdit = lazy(() => import("@/pages/PricingRuleEdit"));
const AddUserPage = lazy(() => import("@/pages/AddUserPage"));
const AddQuarantinePage = lazy(() => import("@/pages/AddQuarantinePage"));
const QuarantineDetailsPage = lazy(() => import("@/pages/QuarantineDetailsPage"));
const AddOfferPage = lazy(() => import("@/pages/AddOfferPage"));
const AddOffersPage = lazy(() => import("@/pages/AddOffersPage"));
const EditOffersPage = lazy(() => import("@/pages/EditOffersPage"));
const BMSOfferViewPage = lazy(() => import("@/pages/BMSOfferViewPage"));
const AddBusinessDirectoryPage = lazy(
  () => import("@/pages/AddBusinessDirectoryPage")
);
const OfferViewPage = lazy(() => import("@/pages/OfferViewPage"));
const TemplateList = lazy(() => import("@/pages/TemplateList"));
const AddTemplatePage = lazy(() => import("@/pages/AddTemplatePage"));
const TemplateView = lazy(() => import("@/pages/TemplateView"));
const Amenities = lazy(() => import("@/pages/Amenities"));
const AmenitiesList = lazy(() => import("@/pages/AmenitiesList"));
const BankDetailsCreate = lazy(() => import("@/pages/BankDetailsCreate"));
const BankDetailsEdit = lazy(() => import("@/pages/BankDetailsEdit"));
const BankDetailsList = lazy(() => import("@/pages/BankDetailsList"));
const Banks = lazy(() => import("@/pages/Banks"));
const BanksList = lazy(() => import("@/pages/BanksList"));
const BanksCreate = lazy(() => import("@/pages/BankDetailsCreate"));
const BannerAdd = lazy(() => import("@/pages/BannerAdd"));
const BannerEdit = lazy(() => import("@/pages/BannerEdit"));
const BannerList = lazy(() => import("@/pages/BannerList"));
const CategoryTypes = lazy(() => import("@/pages/CategoryTypes"));
const CategoryTypesEdit = lazy(() => import("@/pages/CategoryTypesEdit"));
const CategoryTypesList = lazy(() => import("@/pages/CategoryTypesList"));
const CommonFiles = lazy(() => import("@/pages/CommonFiles"));
const CompanyCreate = lazy(() => import("@/pages/CompanyCreate"));
const CompanyEdit = lazy(() => import("@/pages/CompanyEdit"));
const CompanyList = lazy(() => import("@/pages/CompanyList"));
const ConstructionStatus = lazy(() => import("@/pages/ConstructionStatus"));
const ConstructionStatusEdit = lazy(
  () => import("@/pages/ConstructionStatusEdit")
);
const ConstructionStatusList = lazy(
  () => import("@/pages/ConstructionStatusList")
);
const ConstructionUpdatesCreate = lazy(
  () => import("@/pages/ConstructionUpdatesCreate")
);
const ConstructionUpdatesEdit = lazy(
  () => import("@/pages/ConstructionUpdatesEdit")
);
const ConstructionUpdatesList = lazy(
  () => import("@/pages/ConstructionUpdatesList")
);
const CreateRuleEngine = lazy(() => import("@/pages/CreateRuleEngine"));
const EnquiryList = lazy(() => import("@/pages/EnquiryList"));
const EventCreate = lazy(() => import("@/pages/EventCreate"));
const EventEdit = lazy(() => import("@/pages/EventEdit"));
const EventList = lazy(() => import("@/pages/EventList"));
const LoyaltyEventList = lazy(() => import("@/pages/LoyaltyEventList"));
const OffersList = lazy(() => import("@/pages/OffersList"));
const LoyaltyOffersList = lazy(() => import("@/pages/LoyaltyOffersList"));
const FaqCategoryForm = lazy(() => import("@/pages/FaqCategoryForm"));
const FaqCategoryList = lazy(() => import("@/pages/FaqCategoryList"));
const FaqCreate = lazy(() => import("@/pages/FaqCreate"));
const FaqEdit = lazy(() => import("@/pages/FaqEdit"));
const FaqList = lazy(() => import("@/pages/FaqList"));
const FaqSubCategory = lazy(() => import("@/pages/FaqSubCategory"));
const FaqSubCategoryList = lazy(() => import("@/pages/FaqSubCategoryList"));
const Gallery = lazy(() => import("@/pages/Gallery"));
const GalleryDetails = lazy(() => import("@/pages/GalleryDetails"));
const GalleryList = lazy(() => import("@/pages/GalleryList"));
const HomeLoanCreate = lazy(() => import("@/pages/HomeLoanCreate"));
const HomeLoanEdit = lazy(() => import("@/pages/HomeLoanEdit"));
const HomeLoanList = lazy(() => import("@/pages/HomeLoanList"));
const ImageConfigCreate = lazy(() => import("@/pages/ImageConfigCreate"));
const ImageConfigEdit = lazy(() => import("@/pages/ImageConfigEdit"));
const ImageConfigList = lazy(() => import("@/pages/ImageConfigList"));
const LoanManagerAdd = lazy(() => import("@/pages/LoanManagerAdd"));
const LoanManagerEdit = lazy(() => import("@/pages/LoanManagerEdit"));
const LoanManagerList = lazy(() => import("@/pages/LoanManagerList"));
const LockFunctionCreate = lazy(() => import("@/pages/LockFunctionCreate"));
const LockFunctionList = lazy(() => import("@/pages/LockFunctionList"));
const LockRoleCreate = lazy(() => import("@/pages/LockRoleCreate"));
const LockRoleList = lazy(() => import("@/pages/LockRoleList"));
const LoyaltyManagersCreate = lazy(
  () => import("@/pages/LoyaltyManagersCreate")
);
const LoyaltyEventCreate = lazy(() => import("@/pages/LoyaltyEventCreate"));
const LoyaltyEventEdit = lazy(() => import("@/pages/LoyaltyEventEdit"));
const LoyaltyEventDetails = lazy(() => import("@/pages/LoyaltyEventDetails"));
const LoyaltyAddOfferPage = lazy(() => import("@/pages/LoyaltyAddOfferPage"));
const LoyaltyManagersEdit = lazy(() => import("@/pages/LoyaltyManagersEdit"));
const LoyaltyManagersList = lazy(() => import("@/pages/LoyaltyManagersList"));
const NewGallery = lazy(() => import("@/pages/NewGallery"));
const NoticeboardCreate = lazy(() => import("@/pages/NoticeboardCreate"));
const NoticeboardEdit = lazy(() => import("@/pages/NoticeboardEdit"));
const NoticeboardList = lazy(() => import("@/pages/NoticeboardList"));
const NoticeboardDetails = lazy(() => import("@/pages/NoticeboardDetails"));
const BroadcastDetails = lazy(() => import("@/pages/BroadcastDetails"));
const OrganizationCreate = lazy(() => import("@/pages/OrganizationCreate"));
const OrganizationList = lazy(() => import("@/pages/OrganizationList"));
const OrganizationUpdate = lazy(() => import("@/pages/OrganizationUpdate"));
const ProjectDetailsCreate = lazy(() => import("@/pages/ProjectDetailsCreate"));
const ProjectDetailsEdit = lazy(() => import("@/pages/ProjectDetailsEdit"));
const ProjectDetails = lazy(() => import("@/pages/ProjectDetails"));
const PublicDirectoryList = lazy(() => import("@/pages/PublicDirectoryList"));
const PublicDirectoryForm = lazy(() => import("@/pages/PublicDirectoryForm"));
const PublicDirectoryDetails = lazy(() => import("@/pages/PublicDirectoryDetails"));
const QuickCallIcons = lazy(() => import("@/pages/QuickCallIcons"));
const UserVehicleList = lazy(() => import("@/pages/UserVehicleList"));
const UserVehicleAdd = lazy(() => import("@/pages/UserVehicleAdd"));
const UserVehicleDetails = lazy(() => import("@/pages/UserVehicleDetails"));
const ProjectDetailsList = lazy(() => import("@/pages/ProjectDetailsList"));
const PropertyType = lazy(() => import("@/pages/PropertyType"));
const PropertyTypeEdit = lazy(() => import("@/pages/PropertyTypeEdit"));
const PropertyTypeList = lazy(() => import("@/pages/PropertyTypeList"));
const ReferralCreate = lazy(() => import("@/pages/ReferralCreate"));
const ReferralEdit = lazy(() => import("@/pages/ReferralEdit"));
const ReferralList = lazy(() => import("@/pages/ReferralList"));
const ReferralProgramCreate = lazy(
  () => import("@/pages/ReferralProgramCreate")
);
const ReferralProgramEdit = lazy(() => import("@/pages/ReferralProgramEdit"));
const ReferralProgramList = lazy(() => import("@/pages/ReferralProgramList"));
const ServiceCategory = lazy(() => import("@/pages/ServiceCategory"));
const ServiceCategoryList = lazy(() => import("@/pages/ServiceCategoryList"));
const SiteCreate = lazy(() => import("@/pages/SiteCreate"));
const SiteEdit = lazy(() => import("@/pages/SiteEdit"));
const SiteList = lazy(() => import("@/pages/SiteList"));
const SiteVisitCreate = lazy(() => import("@/pages/SiteVisitCreate"));
const SiteVisitEdit = lazy(() => import("@/pages/SiteVisitEdit"));
const SiteVisitList = lazy(() => import("@/pages/SiteVisitList"));
const SiteVisitSlotConfig = lazy(() => import("@/pages/SiteVisitSlotConfig"));
const SiteVisitSlotConfigList = lazy(
  () => import("@/pages/SiteVisitSlotConfigList")
);
const SmtpSettingsEdit = lazy(() => import("@/pages/SmtpSettingsEdit"));
const SmtpSettingsList = lazy(() => import("@/pages/SmtpSettingsList"));
const Specification = lazy(() => import("@/pages/Specification"));
const SpecificationList = lazy(() => import("@/pages/SpecificationList"));
const SpecificationUpdate = lazy(() => import("@/pages/SpecificationUpdate"));
const SupportServiceList = lazy(() => import("@/pages/SupportServiceList"));
const TagAdd = lazy(() => import("@/pages/TagAdd"));
const TdsTutorialsCreate = lazy(() => import("@/pages/TdsTutorialsCreate"));
const TdsTutorialsEdit = lazy(() => import("@/pages/TdsTutorialsEdit"));
const TdsTutorialsList = lazy(() => import("@/pages/TdsTutorialsList"));
const Testimonials = lazy(() => import("@/pages/Testimonials"));
const TestimonialEdit = lazy(() => import("@/pages/TestimonialEdit"));
const TestimonialList = lazy(() => import("@/pages/TestimonialList"));
const UserCreate = lazy(() => import("@/pages/UserCreate"));
const UserDetails = lazy(() => import("@/pages/UserDetails"));
const UserEdit = lazy(() => import("@/pages/UserEdit"));
const UserGroupsCreate = lazy(() => import("@/pages/UserGroupsCreate"));
const UserGroupsEdit = lazy(() => import("@/pages/UserGroupsEdit"));
const UserGroupsList = lazy(() => import("@/pages/UserGroupsList"));
const FMGroupDashboard = lazy(() => import("@/pages/setup/FMGroupDashboard"));
const UserList = lazy(() => import("@/pages/UserList"));
const PressReleasesCreate = lazy(() => import("@/pages/PressReleasesCreate"));
const PressReleasesEdit = lazy(() => import("@/pages/PressReleasesEdit"));
const PressReleasesList = lazy(() => import("@/pages/PressReleasesList"));

// Add lazy imports for loyalty pages
const LoyaltyMembersList = lazy(() => import("@/pages/LoyaltyMembersList"));
const LoyaltyTiersList = lazy(() => import("@/pages/LoyaltyTiersList"));
const RuleEngineList = lazy(() => import("@/pages/RuleEngineList"));
const LockPaymentsList = lazy(() => import("@/pages/LockPaymentsList"));
const HomeLoanRequestsList = lazy(() => import("@/pages/HomeLoanRequestsList"));
const DemandNotesList = lazy(() => import("@/pages/DemandNotesList"));
const OrdersList = lazy(() => import("@/pages/OrdersList"));
const EncashList = lazy(() => import("@/pages/EncashList"));
const AggregatorInventorySection = lazy(
  () => import("@/pages/AggregatorInventorySection")
);
const AggregatorInventoryDetails = lazy(
  () => import("@/pages/AggregatorInventoryDetails")
);
const OrderDetails = lazy(() => import("@/pages/OrderDetails"));

// Add lazy imports for Billing, Redemption, Aggregator pages
const BillingInvoices = lazy(() => import("@/pages/BillingInvoices"));
const BillingInvoiceDetail = lazy(() => import("@/pages/BillingInvoiceDetail"));
const RedemptionReport = lazy(() => import("@/pages/RedemptionReport"));

// Add missing lazy imports
const ProjectConfiguration = lazy(() => import("@/pages/ProjectConfiguraion"));
const ProjectConfigurationList = lazy(
  () => import("@/pages/ProjectConfiguraionList")
);

// BMS Pages
const BMSFeedbacks = lazy(() => import("@/pages/BMSFeedbacks"));
const BMSParking = lazy(() => import("@/pages/BMSParking"));
const BMSGroups = lazy(() => import("@/pages/BMSGroups"));
const BMSQuarantineTracker = lazy(() => import("@/pages/BMSQuarantineTracker"));
const BMSOffers = lazy(() => import("@/pages/BMSOffers"));
const BMSDocumentsFlatRelated = lazy(
  () => import("@/pages/BMSDocumentsFlatRelated")
);
const BMSDocumentsCommonFiles = lazy(
  () => import("@/pages/BMSDocumentsCommonFiles")
);
const BMSDocumentViewer = lazy(() => import("@/pages/BMSDocumentViewer"));
const BMSDocumentsUpload = lazy(() => import("@/pages/BMSDocumentsUpload"));
const BMSBusinessDirectorySetup = lazy(
  () => import("@/pages/BMSBusinessDirectorySetup")
);
const BMSBusinessDirectoryList = lazy(
  () => import("@/pages/BMSBusinessDirectoryList")
);
const CallDirectory = lazy(() => import("@/pages/CallDirectory"));
const BMSMIS = lazy(() => import("@/pages/BMSMIS"));
const BMSHelpdeskReport = lazy(() => import("@/pages/BMSHelpdeskReport"));
const BMSInvoiceReport = lazy(() => import("@/pages/BMSInvoiceReport"));
const BMSHelpdesk = lazy(() => import("@/pages/BMSHelpdesk"));
const BMSCommunicationTemplate = lazy(
  () => import("@/pages/BMSCommunicationTemplate")
);
const BusinessDirectoryDetailsPage = lazy(
  () => import("@/pages/BusinessDirectoryDetailsPage")
);

const HelpdeskDashboard = lazy(() =>
  import("@/pages/BMS/HelpdeskDashboard").then((module) => ({
    default: module.TicketDashboard,
  }))
);
const AddHelpdeskTicket = lazy(() =>
  import("@/pages/BMS/AddHelpdeskTicket").then((module) => ({
    default: module.AddTicketDashboard,
  }))
);
const HelpdeskTicketDetails = lazy(() =>
  import("@/pages/BMS/HelpdeskTicketDetails").then((module) => ({
    default: module.TicketDetailsPage,
  }))
);

// CMS Pages
const CMSFacility = lazy(() => import("@/pages/CMSFacility"));
const CMSRules = lazy(() => import("@/pages/CMSRules"));
const CMSClubMembers = lazy(() => import("@/pages/CMSClubMembers"));
const CMSClubMembersDetails = lazy(
  () => import("@/pages/CMSClubMembersDetails")
);
const AddCMSClubMembers = lazy(() => import("@/pages/AddCMSClubMembers"));
const EditCMSClubMembers = lazy(() => import("@/pages/EditCMSClubMembers"));
const CMSFacilityBookings = lazy(() => import("@/pages/CMSFacilityBookings"));
const AddFacilityBookingPage = lazy(
  () => import("@/pages/AddFacilityBookingPage")
);
const BookingDetailsPage = lazy(() => import("@/pages/BookingDetailsPage"));
const EditFacilityBookingPage = lazy(() => import("@/pages/EditFacilityBookingPage"));
const CMSMembershipPlanSetup = lazy(
  () => import("@/pages/ClubManagement/CMSMembershipPlanSetup")
);
const CMSPayments = lazy(() => import("@/pages/CMSPayments"));
const CMSPaymentPlanSetup = lazy(() => import("@/pages/CMSPaymentPlanSetup"));
const CMSPaymentPlanSetupAdd = lazy(
  () => import("@/pages/CMSPaymentPlanSetupAdd")
);
const CMSPaymentPlanSetupDetails = lazy(
  () => import("@/pages/CMSPaymentPlanSetupDetails")
);

// Campaigns Pages
const CampaignsReferrals = lazy(() => import("@/pages/CampaignsReferrals"));
const CampaignsReferralSetup = lazy(
  () => import("@/pages/CampaignsReferralSetup")
);
const CampaignsOtherProject = lazy(
  () => import("@/pages/CampaignsOtherProject")
);
const CampaignsOtherProjectConfig = lazy(
  () => import("@/pages/CampaignsOtherProjectConfig")
);
const CampaignsOtherProjectEdit = lazy(
  () => import("@/pages/CampaignsOtherProjectEdit")
);
const CampaignsReferralCreate = lazy(
  () => import("@/pages/CampaignsReferralCreate")
);
const CampaignsReferralSetupCreate = lazy(
  () => import("@/pages/CampaignsReferralSetupCreate")
);
const CampaignsReferralSetupEdit = lazy(
  () => import("@/pages/CampaignsReferralSetupEdit")
);
const CampaignsReferralDetail = lazy(
  () => import("@/pages/CampaignsReferralDetail")
);

// F&B Pages
const FBRestaurants = lazy(() => import("@/pages/FBRestaurants"));
const FBNotifications = lazy(() => import("@/pages/FBNotifications"));

// OSR Pages
const OSRSetup = lazy(() => import("@/pages/OSRSetup"));
const OSRManageBookings = lazy(() => import("@/pages/OSRManageBookings"));

// Accounting Pages
const AccountingDashboard = lazy(() => import("@/pages/AccountingDashboard"));
const AccountingChartOfAccounts = lazy(
  () => import("@/pages/AccountingChartOfAccounts")
);
const AccountingLedgerDetails = lazy(
  () => import("@/pages/AccountingLedgerDetails")
);
const AccountingProfitLossLedgerDetails = lazy(
  () => import("@/pages/AccountingProfitLossLedgerDetails")
);
const AccountingSubgroupSetup = lazy(
  () => import("@/pages/AccountingSubgroupSetup")
);
const AccountingOpeningBalances = lazy(
  () => import("@/pages/AccountingOpeningBalances")
);
const AccountingTaxSetup = lazy(() => import("@/pages/AccountingTaxSetup"));
const AccountingCostCenter = lazy(() => import("@/pages/AccountingCostCenter"));
const AccountingTransactions = lazy(
  () => import("@/pages/AccountingTransactions")
);
const AccountingTransactionForm = lazy(
  () => import("@/pages/AccountingTransactionForm")
);
const AccountingInvoices = lazy(() => import("@/pages/AccountingInvoices"));
const AccountingInvoiceCreation = lazy(
  () => import("@/pages/AccountingInvoiceCreation")
);
const AccountingInvoiceDetails = lazy(
  () => import("@/pages/AccountingInvoiceDetails")
);
const AccountingInvoiceEdit = lazy(
  () => import("@/pages/AccountingInvoiceEdit")
);
const AccountingReceipts = lazy(() => import("@/pages/AccountingReceipts"));
const AccountingCharges = lazy(() => import("@/pages/AccountingCharges"));
const AccountingChargeCreation = lazy(
  () => import("@/pages/AccountingChargeCreation")
);
const AccountingChargeEdit = lazy(() => import("@/pages/AccountingChargeEdit"));
const AccountingChargeDetails = lazy(() => import("@/pages/AccountingChargeDetails"));
const AccountingBillCycles = lazy(() => import("@/pages/AccountingBillCycles"));
const AccountingBillCycleCreation = lazy(
  () => import("@/pages/AccountingBillCycleCreation")
);
const AccountingBillCycleEdit = lazy(
  () => import("@/pages/AccountingBillCycleEdit")
);
const AccountingBillCycleDetails = lazy(
  () => import("@/pages/AccountingBillCycleDetails")
);
const AccountingUnitsBillCycleMapping = lazy(
  () => import("@/pages/AccountingUnitsBillCycleMapping")
);
const AccountingUnitsBillCycleMappingCreation = lazy(
  () => import("@/pages/AccountingUnitsBillCycleMappingCreation")
);
const AccountingUnitsBillCycleMappingDetails = lazy(
  () => import("@/pages/AccountingUnitsBillCycleMappingDetails")
);
const AccountingChargeCalculations = lazy(
  () => import("@/pages/AccountingChargeCalculations")
);
const AccountingCustomSettings = lazy(
  () => import("@/pages/AccountingCustomSettings")
);
const AccountingBalanceSheet = lazy(
  () => import("@/pages/AccountingBalanceSheet")
);
const AccountingProfitLoss = lazy(() => import("@/pages/AccountingProfitLoss"));
const AccountingGSTPayable = lazy(() => import("@/pages/AccountingGSTPayable"));
const AccountingGSTReceivable = lazy(
  () => import("@/pages/AccountingGSTReceivable")
);
const AccountingTaxSummary = lazy(() => import("@/pages/AccountingTaxSummary"));
const AccountingInvoiceReport = lazy(
  () => import("@/pages/AccountingInvoiceReport")
);
const AccountingInvoicesReport = lazy(
  () => import("@/pages/AccountingInvoicesReport")
);
const AccountingDownloadReport = lazy(
  () => import("@/pages/AccountingDownloadReport")
);
const PaymentTermsPage = lazy(() => import("@/pages/PaymentTermsPage"));

// Fitout Pages
const FitoutRequests = lazy(() => import("@/pages/FitoutRequests"));
const FitoutRequestAdd = lazy(() => import("@/pages/FitoutRequestAdd"));
const FitoutRequestDetails = lazy(() => import("@/pages/FitoutRequestDetails"));
const FitoutRequestEdit = lazy(() => import("@/pages/FitoutRequestEdit"));
const FitoutSetup = lazy(() => import("@/pages/FitoutSetup"));
const FitoutChecklists = lazy(() => import("@/pages/FitoutChecklists"));
const AddFitoutChecklistPage = lazy(
  () => import("@/pages/AddFitoutChecklistPage")
);
const EditFitoutChecklistPage = lazy(
  () => import("@/pages/EditFitoutChecklistPage")
);
const FitoutChecklistDetailsPage = lazy(
  () => import("@/pages/FitoutChecklistDetailsPage")
);
const CategorySubcategoryPage = lazy(
  () => import("@/components/fitout-requests/CategorySubcategoryDialog")
);
const FitoutDeviations = lazy(() => import("@/pages/FitoutDeviations"));
const FitoutDeviationDetails = lazy(
  () => import("@/pages/FitoutDeviationDetails")
);
const ViolationDetail = lazy(() => import("@/pages/ViolationDetail"));
const FitoutReport = lazy(() => import("@/pages/FitoutReport"));

// SmartSecure Pages
const SmartSecureVisitorIn = lazy(() => import("@/pages/SmartSecureVisitorIn"));
const SmartSecureVisitorOut = lazy(
  () => import("@/pages/SmartSecureVisitorOut")
);
const SmartSecureVisitorHistory = lazy(
  () => import("@/pages/SmartSecureVisitorHistory")
);
const AddVisitorPage = lazy(() => import("@/pages/AddVisitorPage"));
const SmartSecureStaffsAll = lazy(() => import("@/pages/SmartSecureStaffsAll"));
const SmartSecureStaffsIn = lazy(() => import("@/pages/SmartSecureStaffsIn"));
const SmartSecureStaffsOut = lazy(() => import("@/pages/SmartSecureStaffsOut"));
const SmartSecureStaffsHistory = lazy(
  () => import("@/pages/SmartSecureStaffsHistory")
);
const SmartSecureVehiclesOut = lazy(
  () => import("@/pages/SmartSecureVehiclesOut")
);
const SmartSecureVehiclesIn = lazy(
  () => import("@/pages/SmartSecureVehiclesIn")
);
const SmartSecureVehicleInHistory = lazy(
  () => import("@/pages/SmartSecureVehicleInHistory")
);
const SmartSecureVehiclesHistory = lazy(
  () => import("@/pages/SmartSecureVehiclesHistory")
);
const SmartSecureReportsVisitors = lazy(
  () => import("@/pages/SmartSecureReportsVisitors")
);
const SmartSecureReportsStaffs = lazy(
  () => import("@/pages/SmartSecureReportsStaffs")
);
const SmartSecureReportsMemberVehicles = lazy(
  () => import("@/pages/SmartSecureReportsMemberVehicles")
);
const SmartSecureReportsGuestVehicles = lazy(
  () => import("@/pages/SmartSecureReportsGuestVehicles")
);
const SmartSecureReportsPatrolling = lazy(
  () => import("@/pages/SmartSecureReportsPatrolling")
);
const SmartSecureVisitorReport = lazy(
  () => import("@/pages/SmartSecureVisitorReport")
);
const SmartSecureStaffReport = lazy(
  () => import("@/pages/SmartSecureStaffReport")
);
const SmartSecureVehicleReport = lazy(
  () => import("@/pages/SmartSecureVehicleReport")
);
const SmartSecureMaterialReport = lazy(
  () => import("@/pages/SmartSecureMaterialReport")
);
const VisitorsDashboard = lazy(() => import("@/pages/VisitorsDashboard"));
const SmartSecurePatrolling = lazy(
  () => import("@/pages/SmartSecurePatrolling")
);
const SmartSecureSetupGeneral = lazy(
  () => import("@/pages/SmartSecureSetupGeneral")
);
const SmartSecureSetupVisitorParking = lazy(
  () => import("@/pages/SmartSecureSetupVisitorParking")
);
const SmartSecureSetupSupportStaff = lazy(
  () => import("@/pages/SmartSecureSetupSupportStaff")
);
const Petrolling = lazy(() => import("@/pages/Petrolling"));
const ShiftPage = lazy(() => import("@/pages/ShiftPage"));
const RosterPage = lazy(() => import("@/pages/RosterPage"));

// Incidents Pages
const IncidentsSetup = lazy(() => import("@/pages/IncidentsSetup"));
const IncidentsDesignInputs = lazy(
  () => import("@/pages/IncidentsDesignInputs")
);

// Appointmentz Pages
const AppointmentzRMConfig = lazy(() => import("@/pages/AppointmentzRMConfig"));
const AppointmentzSiteScheduling = lazy(
  () => import("@/pages/AppointmentzSiteScheduling")
);

const AppointmentzSlotsConfig = lazy(
  () => import("@/pages/AppointmentzSlotsConfig")
);
const AppointmentzBlockDaysConfig = lazy(
  () => import("@/pages/AppointmentzBlockDaysConfig")
);
const AppointmentzRequest = lazy(() => import("@/pages/AppointmentzRequest"));
const AppointmentzVirtualRequests = lazy(
  () => import("@/pages/AppointmentzVirtualRequests")
);
const AppointmentzManageFlats = lazy(
  () => import("@/pages/AppointmentzManageFlats")
);
const AppointmentzManageFlatDetails = lazy(
  () => import("@/pages/AppointmentzManageFlatDetails")
);
const EncashmentConfigPage = lazy(() => import("@/pages/EncashmentConfigPage"));
const EncashmentRequestsPage = lazy(
  () => import("@/pages/EncashmentRequestsPage")
);
const KycRequestsPage = lazy(() => import("@/pages/KycRequestsPage"));
// Loyalty-section encashment requests page — separate from EncashmentRequestsPage
// above (the ops-console/superadmin version); do not merge these two.
const LoyaltyEncashmentRequestsPage = lazy(
  () => import("@/pages/LoyaltyEncashmentRequestsPage")
);
const AppointmentzEmailConfig = lazy(
  () => import("@/pages/AppointmentzEmailConfig")
);
const PublicSiteScheduleBooking = lazy(
  () => import("@/pages/PublicSiteScheduleBooking")
);

// Wallet Topup Page
const WalletTopup = lazy(() => import("@/pages/WalletTopup"));

// Threshold Alerts Pages
const ThresholdAlerts = lazy(() => import("@/pages/ThresholdAlerts"));
const ThresholdAlertDetail = lazy(() => import("@/pages/ThresholdAlertDetail"));

// Generic Categories Page
const GenericCategories = lazy(() => import("@/pages/GenericCategories"));

// Ways to Earn Page
const WaysToEarnList = lazy(() => import("@/pages/WaysToEarnList"));
const WaysToEarnForm = lazy(() => import("@/pages/WaysToEarnForm"));

// Brand Partners Config Page
const BrandPartnersConfigList = lazy(
  () => import("@/pages/BrandPartnersConfigList")
);

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
  </div>
);

// Wrapper to add Suspense to lazy components
const withSuspense = (Component: React.LazyExoticComponent<any>) => {
  return () => (
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  );
};

export const setupMemberRoutes = (
  <>
    <Route path="/bms/helpdesk" element={withSuspense(HelpdeskDashboard)()} />
    <Route
      path="/bms/helpdesk/add"
      element={withSuspense(AddHelpdeskTicket)()}
    />
    <Route
      path="/bms/helpdesk/details/:id"
      element={withSuspense(HelpdeskTicketDetails)()}
    />

    <Route
      path="/loyalty/dashboard"
      element={<Navigate to="/loyalty/home-dashboard" replace />}
    />
    <Route path="/loyalty/home-dashboard" element={<LoyaltyDashboardNew />} />
    <Route path="/loyalty/details-dashboard" element={<LoyaltyDashboard />} />
    <Route
      path="/loyalty-dashboard"
      element={<Navigate to="/loyalty/home-dashboard" replace />}
    />
    <Route
      path="/loyalty-dashboard-new"
      element={<Navigate to="/loyalty/details-dashboard" replace />}
    />
    <Route path="/loyalty/rule-engine" element={<LoyaltyRuleEngine />} />
    <Route path="/loyalty/wallet-management" element={<WalletManagement />} />
    <Route
      path="/loyalty/encashment/config"
      Component={withSuspense(EncashmentConfigPage)}
    />
    <Route
      path="/loyalty/encashment/requests"
      Component={withSuspense(EncashmentRequestsPage)}
    />
    <Route
      path="/loyalty/encashment/kyc-requests"
      Component={withSuspense(KycRequestsPage)}
    />
    <Route
      path="/loyalty/encashment-requests"
      Component={withSuspense(LoyaltyEncashmentRequestsPage)}
    />
    <Route path="/settings/wallet-topup" element={<WalletTopup />} />
    <Route
      path="/settings/threshold-alerts"
      Component={withSuspense(ThresholdAlerts)}
    />
    <Route
      path="/settings/threshold-alerts/:id"
      Component={withSuspense(ThresholdAlertDetail)}
    />
    <Route
      path="/settings/generic-categories"
      Component={withSuspense(GenericCategories)}
    />
    <Route
      path="/settings/ways-to-earn"
      Component={withSuspense(WaysToEarnList)}
    />
    <Route
      path="/settings/ways-to-earn/add"
      Component={withSuspense(WaysToEarnForm)}
    />
    <Route
      path="/settings/ways-to-earn/:id/edit"
      Component={withSuspense(WaysToEarnForm)}
    />
    <Route
      path="/settings/brand-partners-config"
      Component={withSuspense(BrandPartnersConfigList)}
    />
    <Route path="/loyalty/customers" element={<LoyaltyCustomers />} />
    <Route path="/loyalty/customers/:id" element={<LoyaltyCustomerDetails />} />
    <Route
      path="/loyalty/inventory-section"
      element={<LoyaltyInventorySection />}
    />
    <Route
      path="/loyalty/inventory-details/:id"
      element={<LoyaltyInventoryDetails />}
    />
    <Route path="/settings/amenities" Component={withSuspense(Amenities)} />
    <Route
      path="/settings/amenities-list"
      Component={withSuspense(AmenitiesList)}
    />
    <Route
      path="/settings/amenities-edit/:id"
      Component={withSuspense(EditAmenities)}
    />

    {/* Connectivity Type Routes */}
    <Route
      path="/settings/connectivity-type-list"
      Component={withSuspense(ConnectivityTypeList)}
    />
    <Route
      path="/settings/connectivity-type-create"
      Component={withSuspense(ConnectivityTypeCreate)}
    />
    <Route
      path="/settings/connectivity-type-edit/:id"
      Component={withSuspense(ConnectivityTypeEdit)}
    />

    <Route path="/settings/add-user" Component={withSuspense(AddUserPage)} />
    <Route
      path="/quarantine-tracker/add"
      Component={withSuspense(AddQuarantinePage)}
    />
    <Route
      path="/quarantine-tracker/view/:id"
      Component={withSuspense(QuarantineDetailsPage)}
    />
    <Route
      path="/quarantine-tracker/edit/:id"
      Component={withSuspense(AddQuarantinePage)}
    />
    {/* Bank Details Routes */}
    <Route
      path="/settings/bank-details-create"
      Component={withSuspense(BankDetailsCreate)}
    />
    <Route
      path="/settings/bank-details-edit/:id"
      Component={withSuspense(BankDetailsEdit)}
    />
    <Route
      path="/settings/bank-details-list"
      Component={withSuspense(BankDetailsList)}
    />
    <Route
      path="/settings/pricing-rule-list"
      Component={withSuspense(PricingRuleList)}
    />
    <Route
      path="/settings/pricing-rule-create"
      Component={withSuspense(AddPricingRulePage)}
    />
    <Route
      path="/settings/pricing-rule-edit/:id"
      Component={withSuspense(PricingRuleEdit)}
    />
    {/* Banks Routes */}
    <Route path="/settings/banks/:bankId?" Component={withSuspense(Banks)} />
    <Route path="/settings/banks-list" Component={withSuspense(BanksList)} />
    <Route
      path="/settings/banks/create"
      Component={withSuspense(BanksCreate)}
    />

    {/* Banner Routes */}
    <Route path="/maintenance/banner-add" Component={withSuspense(BannerAdd)} />
    <Route
      path="/maintenance/banner-edit/:id"
      Component={withSuspense(BannerEdit)}
    />
    <Route
      path="/maintenance/banner-list"
      Component={withSuspense(BannerList)}
    />

    {/* Category Types Routes */}
    <Route
      path="/settings/category-types"
      Component={withSuspense(CategoryTypes)}
    />
    <Route
      path="/settings/category-types-edit/:id"
      Component={withSuspense(CategoryTypesEdit)}
    />
    <Route
      path="/settings/category-types-list"
      Component={withSuspense(CategoryTypesList)}
    />

    {/* Common Files Routes */}
    <Route
      path="/settings/common-files"
      Component={withSuspense(CommonFiles)}
    />

    {/* Company Routes */}
    <Route
      path="/maintenance/company-create"
      Component={withSuspense(CompanyCreate)}
    />
    <Route
      path="/maintenance/company-edit/:id"
      Component={withSuspense(CompanyEdit)}
    />
    <Route
      path="/maintenance/company-list"
      Component={withSuspense(CompanyList)}
    />

    {/* Construction Status Routes */}
    <Route
      path="/settings/construction-status"
      Component={withSuspense(ConstructionStatus)}
    />
    <Route
      path="/settings/construction-status-edit/:id"
      Component={withSuspense(ConstructionStatusEdit)}
    />
    <Route
      path="/settings/construction-status-list"
      Component={withSuspense(ConstructionStatusList)}
    />

    {/* Construction Updates Routes */}
    <Route
      path="/settings/construction-updates-create"
      Component={withSuspense(ConstructionUpdatesCreate)}
    />
    <Route
      path="/settings/construction-updates-edit/:id"
      Component={withSuspense(ConstructionUpdatesEdit)}
    />
    <Route
      path="/settings/construction-updates-list"
      Component={withSuspense(ConstructionUpdatesList)}
    />

    {/* Rule Engine Routes */}
    <Route
      path="/loyalty/create-rule-engine"
      Component={withSuspense(CreateRuleEngine)}
    />

    {/* Enquiry Routes */}
    <Route
      path="/settings/enquiry-list"
      Component={withSuspense(EnquiryList)}
    />

    {/* Event Routes */}
    <Route
      path="/maintenance/event-create"
      Component={withSuspense(EventCreate)}
    />
    {/* <Route path="/maintenance/event-details/:id" element={<EventDetails />} /> */}
    <Route path="/maintenance/event-details/:id" element={<EventDetails />} />
    <Route
      path="/maintenance/event-edit/:id"
      Component={withSuspense(EventEdit)}
    />
    <Route
      path="/loyalty/event-create"
      Component={withSuspense(LoyaltyEventCreate)}
    />
    {/* <Route path="/loyalty/event-details/:id" element={<EventDetails />} /> */}
    <Route
      path="/loyalty/event-details/:id"
      element={<LoyaltyEventDetails />}
    />
    <Route
      path="/loyalty/event-edit/:id"
      Component={withSuspense(LoyaltyEventEdit)}
    />
    <Route path="/maintenance/event-list" Component={withSuspense(EventList)} />
    <Route
      path="/loyalty/event-list"
      Component={withSuspense(LoyaltyEventList)}
    />

    <Route
      path="/maintenance/offers-list"
      Component={withSuspense(OffersList)}
    />
    <Route
      path="/loyalty/offers-list"
      Component={withSuspense(LoyaltyOffersList)}
    />
    {/* Noticeboard Routes (Broadcast) */}
    <Route
      path="/maintenance/noticeboard-list"
      Component={withSuspense(NoticeboardList)}
    />
    <Route
      path="/maintenance/noticeboard-create"
      Component={withSuspense(BroadcastCreate)}
    />
    <Route
      path="/maintenance/noticeboard-edit/:id"
      Component={withSuspense(NoticeboardEdit)}
    />
    <Route
      path="/maintenance/noticeboard-details/:id"
      Component={withSuspense(BroadcastDetails)}
    />

    {/* FAQ Routes */}
    <Route
      path="/settings/faq-category-form"
      Component={withSuspense(FaqCategoryForm)}
    />
    <Route
      path="/settings/faq-category-form/:faqId"
      Component={withSuspense(FaqCategoryForm)}
    />
    <Route
      path="/settings/faq-category-list"
      Component={withSuspense(FaqCategoryList)}
    />
    <Route
      path="/settings/user-vehicles"
      Component={withSuspense(UserVehicleList)}
    />
    <Route
      path="/settings/user-vehicles/add"
      Component={withSuspense(UserVehicleAdd)}
    />
    <Route
      path="/settings/user-vehicles/:id/edit"
      Component={withSuspense(UserVehicleAdd)}
    />
    <Route
      path="/settings/user-vehicles/:id"
      Component={withSuspense(UserVehicleDetails)}
    />
    <Route path="/maintenance/faq-create" Component={withSuspense(FaqCreate)} />
    <Route path="/maintenance/faq-edit/:id" Component={withSuspense(FaqEdit)} />
    <Route path="/maintenance/faq-list" Component={withSuspense(FaqList)} />
    <Route
      path="/settings/faq-subcategory"
      Component={withSuspense(FaqSubCategory)}
    />
    <Route
      path="/settings/faq-subcategory/:faqSubId"
      Component={withSuspense(FaqSubCategory)}
    />
    <Route
      path="/settings/faq-subcategory/:faqSubId/edit"
      Component={withSuspense(FaqSubCategory)}
    />
    <Route
      path="/settings/faq-subcategory-list"
      Component={withSuspense(FaqSubCategoryList)}
    />

    {/* Gallery Routes */}
    <Route path="/setup-member/gallery" Component={withSuspense(Gallery)} />
    <Route
      path="/setup-member/gallery-details/:id"
      Component={withSuspense(GalleryDetails)}
    />
    <Route
      path="/setup-member/gallery-list"
      Component={withSuspense(GalleryList)}
    />
    <Route
      path="/setup-member/new-gallery"
      Component={withSuspense(NewGallery)}
    />

    {/* Home Loan Routes */}
    <Route
      path="/settings/home-loan-create"
      Component={withSuspense(HomeLoanCreate)}
    />
    <Route
      path="/settings/home-loan-edit/:id"
      Component={withSuspense(HomeLoanEdit)}
    />
    <Route
      path="/settings/home-loan-list"
      Component={withSuspense(HomeLoanList)}
    />

    {/* Image Config Routes */}
    <Route
      path="/settings/image-config-create"
      Component={withSuspense(ImageConfigCreate)}
    />
    <Route
      path="/settings/image-config-edit/:id"
      Component={withSuspense(ImageConfigEdit)}
    />
    <Route
      path="/settings/image-config-list"
      Component={withSuspense(ImageConfigList)}
    />

    {/* Loan Manager Routes */}
    <Route
      path="/settings/loan-manager-add"
      Component={withSuspense(LoanManagerAdd)}
    />
    <Route
      path="/settings/loan-manager-edit/:id"
      Component={withSuspense(LoanManagerEdit)}
    />
    <Route
      path="/settings/loan-manager-list"
      Component={withSuspense(LoanManagerList)}
    />

    {/* Department Routes */}
    <Route
      path="/settings/department-list"
      Component={withSuspense(DepartmentList)}
    />
    <Route
      path="/settings/department-create"
      Component={withSuspense(DepartmentCreate)}
    />

    {/* Lock Function Routes */}
    <Route
      path="/settings/lock-function-create"
      Component={withSuspense(LockFunctionCreate)}
    />
    <Route
      path="/settings/lock-function-list"
      Component={withSuspense(LockFunctionList)}
    />
    <Route
      path="/settings/lock-function-edit/:id"
      element={<LockFunctionEdit />}
    />

    {/* Lock Role Routes */}
    <Route
      path="/settings/lock-role-create"
      Component={withSuspense(LockRoleCreate)}
    />
    <Route
      path="/settings/lock-role-list"
      Component={withSuspense(LockRoleList)}
    />

    {/* Loyalty Manager Routes */}
    <Route
      path="/loyalty/loyalty-managers-create"
      Component={withSuspense(LoyaltyManagersCreate)}
    />
    <Route
      path="/loyalty/loyalty-managers-edit/:id"
      Component={withSuspense(LoyaltyManagersEdit)}
    />
    <Route
      path="/loyalty/loyalty-managers-list"
      Component={withSuspense(LoyaltyManagersList)}
    />

    {/* Organization Routes */}
    <Route
      path="/maintenance/organization-create"
      Component={withSuspense(OrganizationCreate)}
    />
    <Route
      path="/maintenance/organization-list"
      Component={withSuspense(OrganizationList)}
    />
    <Route
      path="/maintenance/organization-update/:id"
      Component={withSuspense(OrganizationUpdate)}
    />

    {/* Project Details Routes */}
    <Route
      path="/maintenance/project-details-create"
      Component={withSuspense(ProjectDetailsCreate)}
    />
    <Route
      path="/maintenance/project-details-edit/:id"
      Component={withSuspense(ProjectDetailsEdit)}
    />
    <Route
      path="/maintenance/project-details-view/:id"
      Component={withSuspense(ProjectDetails)}
    />
    <Route
      path="/maintenance/project-details-list"
      Component={withSuspense(ProjectDetailsList)}
    />

    <Route
      path="/settings/project-building-type"
      Component={withSuspense(ProjectBuildingType)}
    />
    <Route
      path="/settings/project-building-type-edit/:id"
      Component={withSuspense(ProjectBuildingTypeEdit)}
    />
    <Route
      path="/settings/project-building-type-list"
      Component={withSuspense(ProjectBuildingTypeList)}
    />

    <Route
      path="/settings/project-details-create"
      Component={withSuspense(ProjectDetailsCreate)}
    />
    <Route
      path="/settings/project-details-edit/:id"
      Component={withSuspense(ProjectDetailsEdit)}
    />
    <Route
      path="/settings/project-details-view/:id"
      Component={withSuspense(ProjectDetails)}
    />
    <Route
      path="/settings/project-details-list"
      Component={withSuspense(ProjectDetailsList)}
    />

    {/* Property Type Routes */}
    <Route
      path="/settings/property-type"
      Component={withSuspense(PropertyType)}
    />
    <Route
      path="/settings/property-type-edit/:id"
      Component={withSuspense(PropertyTypeEdit)}
    />
    <Route
      path="/settings/property-type-list"
      Component={withSuspense(PropertyTypeList)}
    />

    {/* Referral Routes */}
    <Route
      path="/loyalty/referral-create"
      Component={withSuspense(ReferralCreate)}
    />
    <Route
      path="/loyalty/referral-edit/:id"
      Component={withSuspense(ReferralEdit)}
    />
    <Route
      path="/loyalty/referral-list"
      Component={withSuspense(ReferralList)}
    />

    {/* Referral Program Routes */}
    <Route
      path="/maintenance/referral-program-create"
      Component={withSuspense(ReferralProgramCreate)}
    />
    <Route
      path="/maintenance/referral-program-edit/:id"
      Component={withSuspense(ReferralProgramEdit)}
    />
    <Route
      path="/maintenance/referral-program-list"
      Component={withSuspense(ReferralProgramList)}
    />

    {/* Service Category Routes */}
    <Route
      path="/settings/service-category"
      Component={withSuspense(ServiceCategory)}
    />
    <Route
      path="/settings/service-category/:serviceId"
      Component={withSuspense(ServiceCategory)}
    />
    <Route
      path="/settings/service-category-list"
      Component={withSuspense(ServiceCategoryList)}
    />

    {/* Site Routes */}
    <Route
      path="/maintenance/site-create"
      Component={withSuspense(SiteCreate)}
    />
    <Route
      path="/maintenance/site-edit/:id"
      Component={withSuspense(SiteEdit)}
    />
    <Route path="/maintenance/site-list" Component={withSuspense(SiteList)} />

    {/* Site Visit Routes */}
    <Route
      path="/settings/site-visit-create"
      Component={withSuspense(SiteVisitCreate)}
    />
    <Route
      path="/settings/site-visit-edit/:id"
      Component={withSuspense(SiteVisitEdit)}
    />
    <Route
      path="/settings/site-visit-list"
      Component={withSuspense(SiteVisitList)}
    />

    {/* Site Visit Slot Config Routes */}
    <Route
      path="/settings/site-visit-slot-config"
      Component={withSuspense(SiteVisitSlotConfig)}
    />
    <Route
      path="/settings/site-visit-slot-config-list"
      Component={withSuspense(SiteVisitSlotConfigList)}
    />

    {/* SMTP Settings Routes */}
    <Route
      path="/settings/smtp-settings-edit/:id"
      Component={withSuspense(SmtpSettingsEdit)}
    />
    <Route
      path="/settings/smtp-settings-list"
      Component={withSuspense(SmtpSettingsList)}
    />

    {/* Specification Routes */}
    <Route
      path="/maintenance/specification"
      Component={withSuspense(Specification)}
    />
    <Route
      path="/maintenance/specification-list"
      Component={withSuspense(SpecificationList)}
    />
    <Route
      path="/maintenance/specification-update/:id"
      Component={withSuspense(SpecificationUpdate)}
    />

    {/* Support Service Routes */}
    <Route
      path="/settings/support-service-list"
      Component={withSuspense(SupportServiceList)}
    />

    {/* Tag Routes */}
    <Route path="/settings/tag-add" Component={withSuspense(TagAdd)} />

    {/* TDS Tutorials Routes */}
    <Route
      path="/settings/tds-tutorials-create"
      Component={withSuspense(TdsTutorialsCreate)}
    />
    <Route
      path="/settings/tds-tutorials-edit/:id"
      Component={withSuspense(TdsTutorialsEdit)}
    />
    <Route
      path="/settings/tds-tutorials-list"
      Component={withSuspense(TdsTutorialsList)}
    />

    {/* Testimonial Routes */}
    <Route
      path="/maintenance/testimonials"
      Component={withSuspense(Testimonials)}
    />
    <Route
      path="/maintenance/testimonial-edit/:id"
      Component={withSuspense(TestimonialEdit)}
    />
    <Route
      path="/maintenance/testimonial-list"
      Component={withSuspense(TestimonialList)}
    />

    {/* User Routes */}
    <Route path="/settings/user-create" Component={withSuspense(UserCreate)} />
    <Route
      path="/settings/user-details/:id"
      Component={withSuspense(UserDetails)}
    />
    <Route path="/settings/user-edit/:id" Component={withSuspense(UserEdit)} />
    <Route path="/settings/user-list" Component={withSuspense(UserList)} />

    {/* User Groups Routes */}
    <Route
      path="/settings/user-groups-create"
      Component={withSuspense(UserGroupsCreate)}
    />
    <Route
      path="/settings/user-groups-edit/:id"
      Component={withSuspense(UserGroupsEdit)}
    />
    <Route
      path="/settings/user-groups-list"
      Component={withSuspense(UserGroupsList)}
    />
    <Route
      path="/settings/groups-list"
      Component={withSuspense(FMGroupDashboard)}
    />

    {/* Press Releases Routes */}
    <Route
      path="/maintenance/press-releases-create"
      Component={withSuspense(PressReleasesCreate)}
    />
    <Route
      path="/maintenance/press-releases-edit/:id"
      Component={withSuspense(PressReleasesEdit)}
    />
    <Route
      path="/maintenance/press-releases-list"
      Component={withSuspense(PressReleasesList)}
    />

    {/* Loyalty Module Routes */}
    <Route
      path="/loyalty/loyalty-members-list"
      Component={withSuspense(LoyaltyMembersList)}
    />
    <Route path="/contests" element={<ContestListPage />} />
    <Route path="/contests/create" element={<CreateContestPage />} />
    <Route path="/contests/:id/edit" element={<EditContestPage />} />
    <Route path="/contests/:id" element={<ContestDetailsPage />} />
    <Route path="/claims" element={<Claims />} />
    <Route path="/claims/:id" element={<ClaimsDetails />} />
    <Route
      path="/loyalty/loyalty-tiers-list"
      Component={withSuspense(LoyaltyTiersList)}
    />
    <Route path="/loyalty/new-tier" Component={withSuspense(NewTier)} />
    <Route
      path="/loyalty/tier-details/:id"
      Component={withSuspense(TierDetails)}
    />
    <Route
      path="/loyalty/rule-engine-list"
      Component={withSuspense(RuleEngineList)}
    />
    <Route
      path="/loyalty/lock-payments-list"
      Component={withSuspense(LockPaymentsList)}
    />
    <Route
      path="/loyalty/home-loan-requests-list"
      Component={withSuspense(HomeLoanRequestsList)}
    />
    <Route
      path="/loyalty/demand-notes-list"
      Component={withSuspense(DemandNotesList)}
    />
    <Route path="/loyalty/orders-list" Component={withSuspense(OrdersList)} />
    <Route path="/loyalty/encash-list" Component={withSuspense(EncashList)} />
    <Route
      path="/loyalty/billing-invoices"
      Component={withSuspense(BillingInvoices)}
    />
    <Route
      path="/loyalty/billing-invoices/:id"
      Component={withSuspense(BillingInvoiceDetail)}
    />
    <Route
      path="/loyalty/redemption-report"
      Component={withSuspense(RedemptionReport)}
    />
    <Route
      path="/loyalty/aggregator-inventory"
      Component={withSuspense(AggregatorInventorySection)}
    />
    <Route
      path="/loyalty/aggregator-inventory/:id"
      Component={withSuspense(AggregatorInventoryDetails)}
    />

    <Route path="/loyalty/orders/:id" Component={withSuspense(OrderDetails)} />

    {/* Project Configuration Routes */}
    <Route
      path="/settings/project-configuration"
      Component={withSuspense(ProjectConfiguration)}
    />
    <Route
      path="/settings/project-configuration-list"
      Component={withSuspense(ProjectConfigurationList)}
    />
    <Route
      path="/settings/project-configuration-edit/:id"
      element={<ProjectConfigEdit />}
    />

    {/* Plus Services Routes */}
    <Route
      path="/settings/plus-services-list"
      Component={withSuspense(PlusServicesList)}
    />
    <Route
      path="/settings/plus-services-create"
      Component={withSuspense(PlusServicesCreate)}
    />

    {/* BMS Routes */}
    <Route path="/bms/helpdesk" Component={withSuspense(TicketDashboard)} />
    <Route
      path="/bms/communication-template"
      Component={withSuspense(BMSCommunicationTemplate)}
    />
    <Route path="/bms/feedbacks" Component={withSuspense(BMSFeedbacks)} />
    <Route path="/bms/parking" Component={withSuspense(BMSParking)} />
    <Route path="/bms/groups" element={<HiSocGroupsPage />} />
    <Route path="/bms/groups/details/:id" element={<HiSocGroupDetailsPage />} />
    <Route path="/bms/hisoc-event-list" element={<HiSocEventList />} />
    <Route path="/bms/hisoc-event-create" element={<HiSocEventCreate />} />
    <Route path="/bms/hisoc-event-edit/:id" element={<HiSocEventEdit />} />
    <Route
      path="/bms/hisoc-event-details/:id"
      element={<HiSocEventDetails />}
    />
    <Route path="/bms/hisoc-notice-list" element={<HiSocNoticeList />} />
    <Route path="/bms/hisoc-notice-create" element={<HiSocNoticeCreate />} />
    <Route
      path="/bms/hisoc-notice-details/:id"
      element={<HiSocNoticeDetails />}
    />
    <Route path="/bms/hisoc-notice-edit/:id" element={<HiSocNoticeEdit />} />
    <Route
      path="/bms/quarantine-tracker"
      Component={withSuspense(BMSQuarantineTracker)}
    />
    <Route path="/bms/offers" Component={withSuspense(BMSOffers)} />
    <Route
      path="/bms/documents/flat-related"
      Component={withSuspense(BMSDocumentsFlatRelated)}
    />
    <Route
      path="/bms/documents/common-files"
      Component={withSuspense(BMSDocumentsCommonFiles)}
    />
    <Route
      path="/bms/documents/view/:id"
      Component={withSuspense(BMSDocumentViewer)}
    />
    <Route
      path="/bms/documents/upload"
      Component={withSuspense(BMSDocumentsUpload)}
    />
    <Route
      path="/bms/documents/upload-flat"
      Component={withSuspense(BMSDocumentsUpload)}
    />
    <Route
      path="/bms/business-directory/setup"
      Component={withSuspense(BMSBusinessDirectorySetup)}
    />
    <Route
      path="/bms/business-directory/list"
      Component={withSuspense(BMSBusinessDirectoryList)}
    />
    <Route
      path="/bms/business-directory/public-directory"
      Component={withSuspense(PublicDirectoryList)}
    />
    <Route
      path="/bms/business-directory/public-directory/add"
      Component={withSuspense(PublicDirectoryForm)}
    />
    <Route
      path="/bms/business-directory/public-directory/:id/edit"
      Component={withSuspense(PublicDirectoryForm)}
    />
    <Route
      path="/bms/business-directory/public-directory/:id"
      Component={withSuspense(PublicDirectoryDetails)}
    />
    <Route
      path="/bms/business-directory/quick-call-icons"
      Component={withSuspense(QuickCallIcons)}
    />
    <Route
      path="/business-directory/view/:id"
      Component={withSuspense(BusinessDirectoryDetailsPage)}
    />
    <Route path="/bms/call-directory" Component={withSuspense(CallDirectory)} />
    <Route path="/bms/mis" Component={withSuspense(BMSMIS)} />
    <Route
      path="/bms/helpdesk-report"
      Component={withSuspense(BMSHelpdeskReport)}
    />
    <Route
      path="/bms/invoice-report"
      Component={withSuspense(BMSInvoiceReport)}
    />

    {/* CMS Routes */}
    <Route
      path="/cms/facility-setup"
      Component={withSuspense(BookingSetupClubDashboard)}
    />
    <Route
      path="/cms/facility-setup/add"
      Component={withSuspense(AddBookingSetupClubPage)}
    />
    <Route
      path="/cms/facility-setup/:id"
      Component={withSuspense(BookingSetupDetailClubPage)}
    />
    <Route
      path="/cms/facility-setup/edit/:id"
      Component={withSuspense(EditBookingSetupClubPage)}
    />
    <Route path="/cms/rules" Component={withSuspense(CMSRules)} />
    <Route
      path="/cms/membership-plan-setup"
      Component={withSuspense(CMSMembershipPlanSetup)}
    />
    <Route
      path="/cms/membership-plan-setup/add"
      Component={withSuspense(AddMembershipPlanPage)}
    />
    <Route
      path="/cms/membership-plan-setup/edit/:id"
      Component={withSuspense(EditMembershipPlanPage)}
    />
    <Route
      path="/cms/payment-plan-setup"
      Component={withSuspense(CMSPaymentPlanSetup)}
    />
    <Route
      path="/cms/payment-plan-setup/add"
      Component={withSuspense(CMSPaymentPlanSetupAdd)}
    />
    <Route
      path="/cms/payment-plan-setup/:id"
      Component={withSuspense(CMSPaymentPlanSetupDetails)}
    />
    <Route path="/cms/club-members" Component={withSuspense(CMSClubMembers)} />
    <Route
      path="/cms/club-members/view/:id"
      Component={withSuspense(CMSClubMembersDetails)}
    />
    <Route
      path="/cms/club-members/add"
      Component={withSuspense(AddCMSClubMembers)}
    />
    <Route
      path="/cms/club-members/edit/:id"
      Component={withSuspense(EditCMSClubMembers)}
    />
    <Route
      path="/cms/facility-bookings"
      Component={withSuspense(CMSFacilityBookings)}
    />
    <Route
      path="/cms/facility-bookings/:id"
      Component={withSuspense(BookingDetailsPage)}
    />
    <Route
      path="/cms/facility-bookings/add"
      Component={withSuspense(AddFacilityBookingPage)}
    />
    <Route
      path="/cms/facility-bookings/edit/:id"
      Component={withSuspense(EditFacilityBookingPage)}
    />
    <Route path="/cms/payments" Component={withSuspense(CMSPayments)} />

    {/* Campaigns Routes */}
    <Route
      path="/campaigns/referrals"
      Component={withSuspense(CampaignsReferrals)}
    />
    <Route
      path="/campaigns/referral-setup"
      Component={withSuspense(CampaignsReferralSetup)}
    />
    <Route
      path="/campaigns/other-project"
      Component={withSuspense(CampaignsOtherProject)}
    />
    <Route
      path="/campaigns/other-project/configure"
      Component={withSuspense(CampaignsOtherProjectConfig)}
    />
    <Route
      path="/campaigns/other-project/edit/:id"
      Component={withSuspense(CampaignsOtherProjectEdit)}
    />
    <Route
      path="/campaigns/referrals/create"
      Component={withSuspense(CampaignsReferralCreate)}
    />
    <Route
      path="/campaigns/referral-setup/create"
      Component={withSuspense(CampaignsReferralSetupCreate)}
    />
    <Route
      path="/campaigns/referral-setup/edit/:id"
      Component={withSuspense(CampaignsReferralSetupEdit)}
    />
    <Route
      path="/campaigns/referrals/detail/:id"
      Component={withSuspense(CampaignsReferralDetail)}
    />

    {/* F&B Routes */}
    <Route path="/fb/restaurants" Component={withSuspense(FBRestaurants)} />
    <Route path="/fb/notifications" Component={withSuspense(FBNotifications)} />

    {/* OSR Routes */}
    <Route path="/osr/setup" Component={withSuspense(OSRSetup)} />
    <Route
      path="/osr/manage-bookings"
      Component={withSuspense(OSRManageBookings)}
    />

    {/* Accounting Routes */}
    <Route
      path="/accounting/dashboard"
      Component={withSuspense(AccountingDashboard)}
    />
    <Route
      path="/accounting/chart-of-accounts"
      Component={withSuspense(AccountingChartOfAccounts)}
    />
    <Route
      path="/accounting/ledger/:ledgerId"
      Component={withSuspense(AccountingLedgerDetails)}
    />
    <Route
      path="/accounting/subgroup-setup"
      Component={withSuspense(AccountingSubgroupSetup)}
    />
    <Route
      path="/accounting/opening-balances"
      Component={withSuspense(AccountingOpeningBalances)}
    />
    <Route
      path="/accounting/tax-setup"
      Component={withSuspense(AccountingTaxSetup)}
    />
    <Route
      path="/accounting/cost-center"
      Component={withSuspense(AccountingCostCenter)}
    />
    <Route
      path="/accounting/transactions"
      Component={withSuspense(AccountingTransactions)}
    />
    <Route
      path="/accounting/transactions/add"
      Component={withSuspense(AccountingTransactionForm)}
    />
    <Route
      path="/accounting/invoices"
      Component={withSuspense(AccountingInvoices)}
    />
    <Route
      path="/accounting/invoice-creation"
      Component={withSuspense(AccountingInvoiceCreation)}
    />
    <Route
      path="/accounting/invoices/:id"
      Component={withSuspense(AccountingInvoiceDetails)}
    />
    <Route
      path="/accounting/invoices/:id/edit"
      Component={withSuspense(AccountingInvoiceEdit)}
    />
    <Route
      path="/accounting/receipts"
      Component={withSuspense(AccountingReceipts)}
    />
    <Route
      path="/accounting/charges"
      Component={withSuspense(AccountingCharges)}
    />
    <Route
      path="/accounting/charges/add"
      Component={withSuspense(AccountingChargeCreation)}
    />
    <Route
      path="/accounting/charges/:id/edit"
      Component={withSuspense(AccountingChargeEdit)}
    />
    <Route
      path="/accounting/charges/:id"
      Component={withSuspense(AccountingChargeDetails)}
    />
    <Route
      path="/accounting/bill-cycles"
      Component={withSuspense(AccountingBillCycles)}
    />
    <Route
      path="/accounting/bill-cycles/add"
      Component={withSuspense(AccountingBillCycleCreation)}
    />
    <Route
      path="/accounting/bill-cycles/:id/edit"
      Component={withSuspense(AccountingBillCycleEdit)}
    />
    <Route
      path="/accounting/bill-cycles/:id"
      Component={withSuspense(AccountingBillCycleDetails)}
    />
    <Route
      path="/accounting/units-bill-cycle-mapping"
      Component={withSuspense(AccountingUnitsBillCycleMapping)}
    />
    <Route
      path="/accounting/units-bill-cycle-mapping/add"
      Component={withSuspense(AccountingUnitsBillCycleMappingCreation)}
    />
    <Route
      path="/accounting/units-bill-cycle-mapping/:id"
      Component={withSuspense(AccountingUnitsBillCycleMappingDetails)}
    />
    <Route
      path="/accounting/charge-calculations"
      Component={withSuspense(AccountingChargeCalculations)}
    />
    <Route
      path="/accounting/custom-settings"
      Component={withSuspense(AccountingCustomSettings)}
    />
    <Route
      path="/accounting/custom-settings/invoices"
      Component={withSuspense(AccountingCustomSettings)}
    />
    <Route
      path="/accounting/custom-settings/receipts"
      Component={withSuspense(AccountingCustomSettings)}
    />
    <Route
      path="/accounting/balance-sheet"
      Component={withSuspense(AccountingBalanceSheet)}
    />
    <Route
      path="/accounting/profit-loss"
      Component={withSuspense(AccountingProfitLoss)}
    />
    <Route
      path="/accounting/profit-loss/ledger/:ledgerId"
      Component={withSuspense(AccountingProfitLossLedgerDetails)}
    />
    <Route
      path="/accounting/gst-payable"
      Component={withSuspense(AccountingGSTPayable)}
    />
    <Route
      path="/accounting/gst-receivable"
      Component={withSuspense(AccountingGSTReceivable)}
    />
    <Route
      path="/accounting/tax-summary"
      Component={withSuspense(AccountingTaxSummary)}
    />
    <Route
      path="/accounting/invoice-report"
      Component={withSuspense(AccountingInvoiceReport)}
    />
    <Route
      path="/accounting/invoices-report"
      Component={withSuspense(AccountingInvoicesReport)}
    />
    <Route
      path="/accounting/download-report"
      Component={withSuspense(AccountingDownloadReport)}
    />
    <Route
      path="/accounting/payment-terms"
      Component={withSuspense(PaymentTermsPage)}
    />

    {/* Fitout Routes */}
    <Route
      path="/settings/approval-matrix"
      Component={withSuspense(ApprovalMatrixSetupPage)}
    />
    <Route path="/fitout/setup" Component={withSuspense(FitoutSetup)} />
    <Route path="/fitout/requests" Component={withSuspense(FitoutRequests)} />
    <Route
      path="/fitout/requests/add"
      Component={withSuspense(FitoutRequestAdd)}
    />
    <Route
      path="/fitout/requests/details/:id"
      Component={withSuspense(FitoutRequestDetails)}
    />
    <Route
      path="/fitout/requests/edit/:id"
      Component={withSuspense(FitoutRequestEdit)}
    />
    <Route
      path="/fitout/checklists"
      Component={withSuspense(FitoutChecklists)}
    />
    <Route
      path="/fitout/checklists/add"
      Component={withSuspense(AddFitoutChecklistPage)}
    />
    <Route
      path="/fitout/checklists/edit/:id"
      Component={withSuspense(EditFitoutChecklistPage)}
    />
    <Route
      path="/fitout/checklists/details/:id"
      Component={withSuspense(FitoutChecklistDetailsPage)}
    />
    <Route
      path="/fitout/categories-subcategories"
      Component={withSuspense(CategorySubcategoryPage)}
    />
    <Route
      path="/fitout/deviations"
      Component={withSuspense(FitoutDeviations)}
    />
    <Route
      path="/fitout/deviations"
      Component={withSuspense(FitoutDeviations)}
    />
    <Route
      path="/fitout/deviation-details/:flat_id"
      Component={withSuspense(FitoutDeviationDetails)}
    />
    <Route
      path="/fitout/deviation-detail/:deviation_id"
      Component={withSuspense(ViolationDetail)}
    />
    <Route path="/fitout/report" Component={withSuspense(FitoutReport)} />

    {/* SmartSecure Routes */}
    <Route
      path="/smartsecure/visitor-in"
      Component={withSuspense(SmartSecureVisitorIn)}
    />
    <Route
      path="/smartsecure/visitor-out"
      Component={withSuspense(SmartSecureVisitorOut)}
    />
    <Route
      path="/smartsecure/visitor-history"
      Component={withSuspense(VisitorsDashboard)}
    />
    <Route
      path="/smartsecure/visitor-history-list"
      Component={withSuspense(SmartSecureVisitorHistory)}
    />
    <Route
      path="/smartsecure/visitor-in/add"
      Component={withSuspense(AddVisitorPage)}
    />
    <Route path="/smartsecure/staff-all" element={<StaffsDashboard />} />
    <Route path="/smartsecure/staff/add" element={<AddStaffPage />} />
    <Route path="/smartsecure/staff-in" element={<SmartSecureStaffsIn />} />
    <Route
      path="/smartsecure/staffs/in"
      Component={withSuspense(SmartSecureStaffsIn)}
    />
    <Route
      path="/smartsecure/staffs/out"
      Component={withSuspense(SmartSecureStaffsOut)}
    />
    <Route
      path="/smartsecure/staffs/history"
      Component={withSuspense(SmartSecureStaffsHistory)}
    />
    <Route
      path="/smartsecure/vehicles/in"
      Component={withSuspense(SmartSecureVehiclesIn)}
    />
    <Route
      path="/smartsecure/vehicles/out"
      Component={withSuspense(SmartSecureVehiclesOut)}
    />
    <Route
      path="/smartsecure/vehicles/history"
      Component={withSuspense(SmartSecureVehiclesHistory)}
    />
    <Route
      path="/smartsecure/vehicles/in-history"
      Component={withSuspense(SmartSecureVehicleInHistory)}
    />
    <Route
      path="/smartsecure/reports/visitors"
      Component={withSuspense(SmartSecureReportsVisitors)}
    />
    <Route
      path="/smartsecure/reports/staffs"
      Component={withSuspense(SmartSecureReportsStaffs)}
    />
    <Route
      path="/smartsecure/reports/member-vehicles"
      Component={withSuspense(SmartSecureReportsMemberVehicles)}
    />
    <Route
      path="/smartsecure/reports/guest-vehicles"
      Component={withSuspense(SmartSecureReportsGuestVehicles)}
    />
    <Route
      path="/smartsecure/reports/patrolling"
      Component={withSuspense(SmartSecureReportsPatrolling)}
    />
    <Route
      path="/smartsecure/visitor-report"
      Component={withSuspense(SmartSecureVisitorReport)}
    />
    <Route
      path="/smartsecure/staff-report"
      Component={withSuspense(SmartSecureStaffReport)}
    />
    <Route
      path="/smartsecure/vehicle-report"
      Component={withSuspense(SmartSecureVehicleReport)}
    />
    <Route
      path="/smartsecure/material-report"
      Component={withSuspense(SmartSecureMaterialReport)}
    />
    <Route
      path="/smartsecure/petrolling"
      Component={withSuspense(Petrolling)}
    />
    <Route
      path="/smartsecure/patrolling"
      Component={withSuspense(Petrolling)}
    />
    <Route path="/smartsecure/shift" Component={withSuspense(ShiftPage)} />
    <Route path="/smartsecure/roster" Component={withSuspense(RosterPage)} />
    <Route path="/smartsecure/roster/create" element={<RosterCreatePage />} />
    <Route
      path="/smartsecure/roster/detail/:id"
      element={<RosterDetailPage />}
    />
    <Route path="/smartsecure/roster/edit/:id" element={<RosterEditPage />} />

    {/* <Route
      path="/smartsecure/patrolling"
      Component={withSuspense(SmartSecurePatrolling)}
    /> */}
    {/* <Route
      path="/smartsecure/patrolling"
      Component={withSuspense(PatrollingDashboard)}
    /> */}
    <Route
      path="/smartsecure/patrolling-info"
      element={<PatrollingDashboard />}
    />
    <Route
      path="/smartsecure/patrolling-response"
      element={<PatrollingResponsePage />}
    />
    <Route
      path="/smartsecure/patrolling/response"
      element={<PatrollingResponsePage />}
    />
    <Route path="/smartsecure/response" element={<PatrollingResponsePage />} />
    <Route
      path="/smartsecure/setup/general"
      Component={withSuspense(SmartSecureSetupGeneral)}
    />
    <Route
      path="/smartsecure/setup/visitor-parking"
      Component={withSuspense(SmartSecureSetupVisitorParking)}
    />
    <Route
      path="/smartsecure/setup/support-staff"
      Component={withSuspense(SmartSecureSetupSupportStaff)}
    />

    {/* Incidents Routes */}
    <Route path="/incidents/setup" Component={withSuspense(IncidentsSetup)} />
    <Route
      path="/incidents/design-inputs"
      Component={withSuspense(IncidentsDesignInputs)}
    />

    {/* Appointmentz Routes */}
    <Route
      path="/appointmentz/request"
      Component={withSuspense(AppointmentzRequest)}
    />
    <Route
      path="/appointmentz/virtual-requests"
      Component={withSuspense(AppointmentzVirtualRequests)}
    />
    <Route
      path="/appointmentz/manage-flats"
      Component={withSuspense(AppointmentzManageFlats)}
    />
    <Route
      path="/appointmentz/manage-flats/view/:id"
      Component={withSuspense(AppointmentzManageFlatDetails)}
    />
    <Route
      path="/appointmentz/rm-config"
      Component={withSuspense(AppointmentzRMConfig)}
    />
    <Route
      path="/appointmentz/site-scheduling"
      Component={withSuspense(AppointmentzSiteScheduling)}
    />
    <Route
      path="/appointmentz/site-visit-requests"
      Component={withSuspense(AppointmentzSiteScheduling)}
    />

    <Route
      path="/appointmentz/slots-config"
      Component={withSuspense(AppointmentzSlotsConfig)}
    />
    <Route
      path="/appointmentz/block-days-config"
      Component={withSuspense(AppointmentzBlockDaysConfig)}
    />
    <Route
      path="/appointmentz/email-config"
      Component={withSuspense(AppointmentzEmailConfig)}
    />
    <Route
      path="/site_schedule_requests/:encryptedId/schedule"
      Component={withSuspense(PublicSiteScheduleBooking)}
    />

    {/* Offers Routes */}
    <Route path="/offers/add" Component={withSuspense(AddOffersPage)} />
    <Route path="/bms/offers/add" Component={withSuspense(AddOffersPage)} />
    <Route
      path="/bms/offers/edit/:id"
      Component={withSuspense(EditOffersPage)}
    />
    <Route
      path="/bms/offers/view/:id"
      Component={withSuspense(BMSOfferViewPage)}
    />
    <Route path="/offer/add" Component={withSuspense(AddOfferPage)} />
    <Route path="/offer/add/:id" Component={withSuspense(AddOfferPage)} />
    <Route path="/offer/view/:id" Component={withSuspense(OfferViewPage)} />
    {/* <Route path="/loyalty/offers/add" Component={withSuspense(AddOffersPage)} /> */}
    <Route
      path="/loyalty/offer/add"
      Component={withSuspense(LoyaltyAddOfferPage)}
    />
    <Route
      path="/loyalty/offer/add/:id"
      Component={withSuspense(LoyaltyAddOfferPage)}
    />
    <Route
      path="/loyalty/offer/view/:id"
      Component={withSuspense(LoyaltyOfferViewPage)}
    />
    <Route
      path="/bms/business-directory/add"
      Component={withSuspense(AddBusinessDirectoryPage)}
    />
    <Route path="/mis/add" Component={withSuspense(AddMISPage)} />

    {/* Template Routes */}
    <Route
      path="/settings/template-list"
      Component={withSuspense(TemplateList)}
    />
    <Route
      path="/settings/template/list"
      Component={withSuspense(TemplateList)}
    />
    <Route
      path="/settings/template/add"
      Component={withSuspense(AddTemplatePage)}
    />
    <Route
      path="/settings/template/edit/:id"
      Component={withSuspense(AddTemplatePage)}
    />
    <Route
      path="/settings/template/view/:id"
      Component={withSuspense(TemplateView)}
    />
    <Route
      path="/settings/customer-pricing-rule-list"
      Component={withSuspense(CustomerPricingRuleList)}
    />
    <Route
      path="/settings/ticket-management/vendor-setup"
      Component={withSuspense(VendorSetupPage)}
    />
    <Route
      path="/settings/ticket-management/vendor-setup/view/:id"
      Component={withSuspense(VendorSetupDetailsPage)}
    />
  </>
);
