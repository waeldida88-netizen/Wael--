export interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
  checked: boolean;
}

export interface ServerStatus {
  location: string;
  uptime: string;
  activeServerIndex: number;
}

export interface SystemCodes {
  mongodb: string;
  tailwind: string;
  html: string;
}

export type CodeTab = "mongodb" | "tailwind" | "html";

export interface ConsoleLog {
  id: string;
  timestamp: string;
  text: string;
  type: "success" | "info" | "error" | "warning";
}

export interface TeamProtocolError {
  id: string;
  memberName: string;
  role: string;
  errorType: "critical" | "warning" | "minor";
  errorDescription: string;
  timestamp: string;
  location: string;
  resolved: boolean;
  createdAt?: any;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  complianceRate: number; // e.g. 98%
  avatarUrl?: string;
}

export interface ActiveStream {
  id: string;
  memberName: string;
  role: string;
  base64Frame?: string; // Latest captured video image
  micLevel: number;      // Current audio volume amplitude (0-100)
  isActive: boolean;
  lastSeen: string;
  deviceType: "mobile" | "desktop";
  lat?: number;
  lng?: number;
  signalStrength?: number; // Network signal connection strength percentage (0-100)
}

