import Papa from "papaparse";
import { CsvRow, ImportResult, ParsedCsv } from "@/types";
import type { User } from "@/types/user";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      complete: (results) => {
        if (results.errors.length > 0) {
          const critical = results.errors.find((e) => e.type === "Quotes");
          if (critical) {
            reject(new Error(`CSV parsing error: ${critical.message}`));
            return;
          }
        }

        const headers = results.meta.fields || [];
        const rows: CsvRow[] = results.data
          .filter((row) => Object.values(row).some((v) => v && String(v).trim()))
          .map((row) => {
            const cleaned: CsvRow = {};
            for (const [key, value] of Object.entries(row)) {
              cleaned[key] = value != null ? String(value).trim() : "";
            }
            return cleaned;
          });

        resolve({
          headers,
          rows,
          filename: file.name,
          fileSize: file.size,
        });
      },
      error: (error) => reject(new Error(error.message)),
    });
  });
}

export async function processImport(
  headers: string[],
  rows: CsvRow[]
): Promise<ImportResult> {
  const response = await fetch(`${API_URL}/api/import/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ headers, rows }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Import failed (${response.status})`);
  }

  const data = await response.json();
  return {
    imported: data.imported,
    skipped: data.skipped,
    totalImported: data.totalImported,
    totalSkipped: data.totalSkipped,
    totalProcessed: data.totalProcessed,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function downloadSampleCsv(): void {
  const content = [
    "created_at,name,email,country_code,mobile_without_country_code,company,city,state,country,lead_owner,crm_status,crm_note",
    "2026-05-13 14:20:48,John Doe,john.doe@example.com,+91,9876543210,GrowEasy,Mumbai,Maharashtra,India,test@gmail.com,GOOD_LEAD_FOLLOW_UP,Client is asking to reschedule demo",
    "2026-05-13 14:25:30,Sarah Johnson,sarah.johnson@example.com,+91,9876543211,Tech Solutions,Bangalore,Karnataka,India,test@gmail.com,DID_NOT_CONNECT,Person was busy will try again",
    "2026-05-13 14:30:15,Rajesh Patel,rajesh.patel@example.com,+91,9876543212,Startup Inc,Delhi,Delhi,India,test@gmail.com,BAD_LEAD,Not interested",
    "2026-05-13 14:35:22,Priya Singh,priya.singh@example.com,+91,9876543213,Enterprise Corp,Pune,Maharashtra,India,test@gmail.com,SALE_DONE,Deal closed",
  ].join("\n");

  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "groweasy_sample_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export async function loginUser(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Login failed");
  }

  const data = await response.json();
  return data.user as User;
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Registration failed");
  }

  const data = await response.json();
  return data.user as User;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}
