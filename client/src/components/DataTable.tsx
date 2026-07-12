"use client";

import { clsx } from "clsx";
import { ReactNode } from "react";

interface DataTableProps {
  headers: string[];
  rows: Record<string, string>[];
  maxHeight?: string;
  emptyMessage?: string;
}

export function DataTable({
  headers,
  rows,
  maxHeight = "400px",
  emptyMessage = "No data to display",
}: DataTableProps) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="table-container" style={{ maxHeight }}>
      <table className="data-table">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header}>{header.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {headers.map((header) => (
                <td key={header} title={row[header] || ""}>
                  {truncate(row[header] || "—", 50)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface CrmTableProps {
  records: Record<string, string>[];
  maxHeight?: string;
}

export function CrmTable({ records, maxHeight = "400px" }: CrmTableProps) {
  const displayHeaders = [
    "name",
    "email",
    "country_code",
    "mobile_without_country_code",
    "company",
    "city",
    "crm_status",
    "lead_owner",
    "created_at",
  ];

  if (records.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        No records to display
      </div>
    );
  }

  return (
    <div className="table-container" style={{ maxHeight }}>
      <table className="data-table">
        <thead>
          <tr>
            {displayHeaders.map((h) => (
              <th key={h}>{h.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record, i) => (
            <tr key={i}>
              {displayHeaders.map((header) => (
                <td key={header}>
                  {header === "crm_status" && record[header] ? (
                    <StatusBadge status={record[header]} />
                  ) : header === "mobile_without_country_code" && record.country_code ? (
                    `${record.country_code}${record[header]}`
                  ) : (
                    truncate(record[header] || "—", 40)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    SALE_DONE: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    GOOD_LEAD_FOLLOW_UP: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    DID_NOT_CONNECT: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
    BAD_LEAD: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  const label = status.replace(/_/g, " ");

  return (
    <span className={clsx("status-badge", colors[status] || "bg-gray-100 text-gray-600")}>
      {label}
    </span>
  );
}

function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max) + "…";
}

interface StatCardProps {
  label: string;
  value: number;
  color: "green" | "orange" | "blue" | "gray";
  icon?: ReactNode;
}

export function StatCard({ label, value, color, icon }: StatCardProps) {
  const colorClasses = {
    green: "bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300",
    orange: "bg-orange-50 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300",
    blue: "bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300",
    gray: "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300",
  };

  return (
    <div className={clsx("rounded-xl border p-4", colorClasses[color])}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-80">{label}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
        {icon && <div className="opacity-60">{icon}</div>}
      </div>
    </div>
  );
}
