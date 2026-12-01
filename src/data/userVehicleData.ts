// UI-only data for the Settings > User Vehicle screens (no API wired yet).

export type VehicleType = "2-wheeler" | "4-wheeler";
export type RcStatus = "Pending" | "Verified" | "Rejected" | "Missing";
export type ParkingStatus = "Linked" | "Allotted – not linked" | "No parking" | "Slot type mismatch";

export interface UserVehicle {
  id: string;
  registrationNo: string;
  type: VehicleType;
  ev: "Yes" | "No";
  make: string;
  model: string;
  colour: string;
  owner: string;
  role: string;
  towerFlat: string;
  rc: RcStatus;
  parkingSlot: string;
  level: string;
  parkingStatus: ParkingStatus;
}

export const USER_VEHICLES: UserVehicle[] = [
  { id: "VEH-0231", registrationNo: "HR 26 AB 1234", type: "4-wheeler", ev: "No", make: "Maruti Suzuki", model: "Baleno", colour: "White", owner: "Kshitij Rasal", role: "Owner", towerFlat: "B · 1204", rc: "Verified", parkingSlot: "B1-045", level: "Basement 1", parkingStatus: "Linked" },
  { id: "VEH-0232", registrationNo: "HR 26 CD 5678", type: "2-wheeler", ev: "Yes", make: "Ather", model: "450X", colour: "Grey", owner: "Kshitij Rasal", role: "Owner", towerFlat: "B · 1204", rc: "Pending", parkingSlot: "B1-046", level: "Basement 1", parkingStatus: "Linked" },
  { id: "VEH-0233", registrationNo: "HR 26 EF 9012", type: "4-wheeler", ev: "Yes", make: "Tata", model: "Nexon EV", colour: "Blue", owner: "Ananya Mehta", role: "Tenant", towerFlat: "A · 803", rc: "Verified", parkingSlot: "B2-110", level: "Basement 2", parkingStatus: "Linked" },
  { id: "VEH-0234", registrationNo: "HR 26 JK 7788", type: "4-wheeler", ev: "No", make: "Hyundai", model: "Creta", colour: "Black", owner: "Ananya Mehta", role: "Tenant", towerFlat: "A · 803", rc: "Pending", parkingSlot: "—", level: "—", parkingStatus: "Allotted – not linked" },
  { id: "VEH-0235", registrationNo: "DL 3C AX 4455", type: "4-wheeler", ev: "No", make: "Toyota", model: "Innova Crysta", colour: "Silver", owner: "Rahul Verma", role: "Owner", towerFlat: "C · 1502", rc: "Verified", parkingSlot: "S-018", level: "Stilt", parkingStatus: "Linked" },
  { id: "VEH-0236", registrationNo: "HR 26 GH 2201", type: "2-wheeler", ev: "No", make: "Royal Enfield", model: "Classic 350", colour: "Black", owner: "Sunita Sharma", role: "Family member", towerFlat: "A · 402", rc: "Verified", parkingSlot: "OPEN-12", level: "Ground (open)", parkingStatus: "Linked" },
  { id: "VEH-0237", registrationNo: "22 BH 4521 AA", type: "4-wheeler", ev: "No", make: "Kia", model: "Seltos", colour: "White", owner: "Vikram Singh", role: "Owner", towerFlat: "D · 210", rc: "Missing", parkingSlot: "—", level: "—", parkingStatus: "Allotted – not linked" },
  { id: "VEH-0238", registrationNo: "HR 26 LM 3030", type: "4-wheeler", ev: "No", make: "Honda", model: "City", colour: "Red", owner: "Priya Nair", role: "Tenant", towerFlat: "B · 605", rc: "Pending", parkingSlot: "—", level: "—", parkingStatus: "No parking" },
  { id: "VEH-0239", registrationNo: "HR 26 NP 6161", type: "2-wheeler", ev: "No", make: "Honda", model: "Activa", colour: "White", owner: "Priya Nair", role: "Tenant", towerFlat: "B · 605", rc: "Verified", parkingSlot: "—", level: "—", parkingStatus: "No parking" },
  { id: "VEH-0240", registrationNo: "HR 26 QR 9090", type: "4-wheeler", ev: "No", make: "Mahindra", model: "XUV700", colour: "Black", owner: "Arjun Kapoor", role: "Owner", towerFlat: "C · 1101", rc: "Pending", parkingSlot: "—", level: "—", parkingStatus: "No parking" },
];

const ADDED_KEY = "user_vehicles_added";

export const getAddedVehicles = (): UserVehicle[] => {
  try {
    return JSON.parse(sessionStorage.getItem(ADDED_KEY) || "[]");
  } catch {
    return [];
  }
};

export const saveAddedVehicle = (vehicle: UserVehicle) => {
  try {
    sessionStorage.setItem(ADDED_KEY, JSON.stringify([vehicle, ...getAddedVehicles()]));
  } catch {
    // storage unavailable - the list simply won't show the new row
  }
};

export const getAllVehicles = (): UserVehicle[] => [...getAddedVehicles(), ...USER_VEHICLES];

export const nextVehicleId = (): string => {
  const max = getAllVehicles().reduce((m, v) => Math.max(m, Number(v.id.replace(/\D/g, "")) || 0), 0);
  return `VEH-${String(max + 1).padStart(4, "0")}`;
};

// Residents the vehicle can be tagged to (owner, role, tower/flat and mobile are auto-filled)
export const RESIDENTS = [
  { id: "r1", name: "Kshitij Rasal", role: "Owner", towerFlat: "B · 1204", mobile: "+91 98XXXXX210" },
  { id: "r2", name: "Ananya Mehta", role: "Tenant", towerFlat: "A · 803", mobile: "+91 97XXXXX455" },
  { id: "r3", name: "Rahul Verma", role: "Owner", towerFlat: "C · 1502", mobile: "+91 99XXXXX381" },
  { id: "r4", name: "Sunita Sharma", role: "Family member", towerFlat: "A · 402", mobile: "+91 98XXXXX764" },
  { id: "r5", name: "Priya Nair", role: "Tenant", towerFlat: "B · 605", mobile: "+91 96XXXXX072" },
];

// Dropdown values (from the "Dropdown values" sheet)
export const VEHICLE_TYPES: VehicleType[] = ["2-wheeler", "4-wheeler"];
export const COLOURS = ["White", "Black", "Silver", "Grey", "Red", "Blue", "Other"];
export const MAKES = [
  "Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Kia", "Toyota", "Honda", "MG", "Skoda", "Volkswagen",
  "BMW", "Mercedes-Benz", "Audi", "Hero", "Bajaj", "TVS", "Royal Enfield", "Ather", "Ola Electric", "Yamaha",
  "Suzuki", "Other",
];
export const RESIDENT_ROLES = ["Owner", "Tenant", "Family member"];
export const PARKING_STATUSES: ParkingStatus[] = ["Linked", "Allotted – not linked", "No parking", "Slot type mismatch"];
export const PARKING_TYPES = ["Covered", "Open", "Stilt", "Basement", "Mechanical stack"];
export const PARKING_LEVELS = ["Basement 2", "Basement 1", "Stilt", "Ground (open)", "Podium"];
export const SLOT_FOR: VehicleType[] = ["2-wheeler", "4-wheeler"];
export const ALLOTMENT_SOURCES = ["Post-sales booking", "Society allotted", "Rented from society"];
export const SLOT_STATUSES = ["Occupied – linked", "Allotted – free", "Unallotted"];
export const RC_STATUSES: RcStatus[] = ["Pending", "Verified", "Rejected", "Missing"];
export const VEHICLE_STATUSES = ["Active", "Removed"];
export const REMOVE_REASONS = ["Sold", "Moved out", "Scrapped", "Added by mistake", "Duplicate", "Other"];
export const PARKING_SOURCES = ["BPTP post-sales sync", "Manual entry by admin"];
export const RECORD_STATUSES = ["Active", "Inactive", "Draft"];
export const FILE_TYPES = [
  { label: "JPG", mime: ["image/jpeg"] },
  { label: "PNG", mime: ["image/png"] },
  { label: "PDF", mime: ["application/pdf"] },
  { label: "HEIC", mime: ["image/heic", "image/heif"] },
];
export const YES_NO = ["Yes", "No"];
// RC owner check offers Yes / No plus the company-lease / family case
export const RC_OWNER_MATCH = [...YES_NO, "Different owner (company / family)"];

export interface ParkingSlot {
  slot: string;
  level: string;
  parkingType: string;
  slotFor: VehicleType;
}

export const PARKING_SLOTS: ParkingSlot[] = [
  { slot: "B1-045", level: "Basement 1", parkingType: "Covered", slotFor: "4-wheeler" },
  { slot: "B1-046", level: "Basement 1", parkingType: "Covered", slotFor: "2-wheeler" },
  { slot: "B2-110", level: "Basement 2", parkingType: "Basement", slotFor: "4-wheeler" },
  { slot: "S-018", level: "Stilt", parkingType: "Stilt", slotFor: "4-wheeler" },
  { slot: "OPEN-12", level: "Ground (open)", parkingType: "Open", slotFor: "2-wheeler" },
  { slot: "P-007", level: "Podium", parkingType: "Mechanical stack", slotFor: "4-wheeler" },
];

// Indian registration: "HR 26 AB 1234" or BH series "22 BH 1234 AA".
// Auto-formats as the user types: caps, spaces added.
export const formatRegistration = (raw: string): string => {
  const s = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (/^\d/.test(s)) {
    return [s.slice(0, 2), s.slice(2, 4), s.slice(4, 8), s.slice(8, 10)].filter(Boolean).join(" ");
  }
  const series = s.slice(4).match(/^[A-Z]{0,3}/)?.[0] ?? "";
  const number = s.slice(4 + series.length, 4 + series.length + 4);
  return [s.slice(0, 2), s.slice(2, 4), series, number].filter(Boolean).join(" ");
};

export const isValidRegistration = (v: string): boolean =>
  /^[A-Z]{2} \d{2} [A-Z]{1,3} \d{4}$/.test(v) || /^\d{2} BH \d{4} [A-Z]{1,2}$/.test(v);
