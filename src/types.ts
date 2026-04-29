/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AlarmRecord {
  id: string;
  "Ticket Creation": string;
  "Record Cleared By": string;
  "Alarm Location Info": string;
  "Alarm ID": string;
  "Link Count": string;
  "Alarm SN": string;
  "Site Name": string;
  "Ticket Creation Failure Cause": string;
  "EMS Name": string;
  "Alarm Name": string;
  "Ticket ID": string;
  "Outage ID": string;
  "Alarm Source": string;
  "Duration(hh:mm:ss)": string;
  "First Occurred On": string;
  "Cleared On": string;
  "Parent Node": string;
  "Site ID": string;
  "Location": string;
  "Customer Ticket": string;
  "Planned": string;
  "Ticket Creation Time": string;
  "Maintenance Begin On": string;
  "Maintenance Ended On": string;
  "Ticket Created On": string;
  "Clearance Status": string;
  "Vendor": string;
  "Domain": string;
  "Device Type": string;
  "Site Status": string;
  "Clear Alarm First Received On": string;
  "Clear Alarm Last Received On": string;
  "MO Name": string;
  "Site Down Fault": string;
  "Outage Status": string;
  "Diagnosis Status": string;
  "DC Rule ID": string;
  "Probe Name": string;
  // Tracking fields
  trackingNotes?: string;
  trackingStatus?: "Open" | "In Progress" | "Closed" | "Critical";
  attachments?: string[]; // Blob URLs or data URIs
}

export type FilterState = Record<string, string>;

export enum AppView {
  UPLOAD = "upload",
  DASHBOARD = "dashboard",
  DATA_GRID = "data_grid",
  REPORT = "report",
}
