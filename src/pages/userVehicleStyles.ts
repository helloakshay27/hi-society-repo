import { ParkingStatus, RcStatus } from "@/services/userVehicleApi";

export const PARKING_STYLES: Record<ParkingStatus, string> = {
  Linked: "bg-[#C7EDDA] text-[#1B6B3A]",
  "Allotted – not linked": "bg-[#F2C8C4] text-[#9A3412]",
  "No parking": "bg-[#ECEBE6] text-[#5F5E5A]",
  "Slot type mismatch": "bg-[#F9E3B8] text-[#8A5A00]",
};

export const RC_STYLES: Record<RcStatus, string> = {
  Verified: "text-[#1B6B3A]",
  Pending: "text-[#9A6A00]",
  Rejected: "text-[#B42318]",
  Missing: "text-[#B42318]",
};
