"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Modal } from "@/components/Modal";
import { FileUpload } from "@/components/FileUpload";
import { DataTable, CrmTable, StatCard } from "@/components/DataTable";
import { ProcessingOverlay } from "@/components/ProcessingOverlay";
import { AppLoadingSkeleton } from "@/components/AppLoadingSkeleton";
import { parseCsvFile, processImport } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { AppStep, ImportResult, ParsedCsv } from "@/types";
import {
  CheckCircle2,
  XCircle,
  FileText,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function HomePage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState<AppStep>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  useEffect(() => {
    setModalOpen(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit");
      return;
    }

    try {
      setSelectedFile(file);
      const parsed = await parseCsvFile(file);
      if (parsed.rows.length === 0) {
        setError("CSV file contains no data rows");
        setSelectedFile(null);
        return;
      }
      setParsedCsv(parsed);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse CSV");
      setSelectedFile(null);
    }
  }, []);

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setParsedCsv(null);
    setStep("upload");
    setError(null);
  };

  const handleConfirmImport = async () => {
    if (!parsedCsv) return;

    setStep("processing");
    setProgress(10);
    setError(null);

    const progressInterval = setInterval(() => {
      setProgress((p) => Math.min(p + 8, 85));
    }, 800);

    try {
      const result = await processImport(parsedCsv.headers, parsedCsv.rows);
      clearInterval(progressInterval);
      setProgress(100);
      setImportResult(result);
      setStep("results");
    } catch (err) {
      clearInterval(progressInterval);
      setError(err instanceof Error ? err.message : "Import failed");
      setStep("preview");
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setParsedCsv(null);
    setImportResult(null);
    setStep("upload");
    setError(null);
    setProgress(0);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (step === "processing") return;
    setModalOpen(false);
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (isLoading || !user) {
    return <AppLoadingSkeleton />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        user={user}
        onLogout={handleLogout}
      />

      <main className="flex-1 p-6 lg:p-8 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Lead Sources
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Connect, manage, and control all your lead channels from one dashboard.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <IntegrationCard
              title="CSV Import"
              description="Bulk import leads from any CSV format using AI field mapping"
              active
              onClick={() => setModalOpen(true)}
            />
            <IntegrationCard
              title="Google Ads"
              description="Connect your Google Ads account"
            />
            <IntegrationCard
              title="WhatsApp"
              description="Integrate WhatsApp Business API"
            />
          </div>

          {importResult && !modalOpen && (
            <ResultsSummary result={importResult} onViewDetails={() => setModalOpen(true)} />
          )}
        </div>
      </main>

      <Modal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        title="Import Leads via CSV"
        subtitle="Upload a CSV file to bulk import leads into your system."
        footer={
          step !== "processing" ? (
            <>
              {step === "results" ? (
                <button type="button" onClick={handleReset} className="btn-secondary flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Import Another
                </button>
              ) : (
                <button type="button" onClick={handleCloseModal} className="btn-secondary">
                  Cancel
                </button>
              )}
              {step === "preview" && (
                <button type="button" onClick={handleConfirmImport} className="btn-primary">
                  Confirm Import
                </button>
              )}
              {step === "upload" && selectedFile && (
                <button
                  type="button"
                  onClick={() => parsedCsv && setStep("preview")}
                  className="btn-primary"
                  disabled={!parsedCsv}
                >
                  Upload File
                </button>
              )}
            </>
          ) : undefined
        }
      >
        {error && (
          <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {step === "upload" && (
          <FileUpload
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            onRemove={handleRemoveFile}
          />
        )}

        {step === "preview" && parsedCsv && (
          <div>
            <FileUpload
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              onRemove={handleRemoveFile}
            />
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Preview ({parsedCsv.rows.length} rows)
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {parsedCsv.headers.length} columns
                </span>
              </div>
              <DataTable
                headers={parsedCsv.headers}
                rows={parsedCsv.rows.slice(0, 100)}
                maxHeight="350px"
              />
              {parsedCsv.rows.length > 100 && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
                  Showing first 100 of {parsedCsv.rows.length} rows
                </p>
              )}
            </div>
          </div>
        )}

        {step === "processing" && (
          <ProcessingOverlay progress={progress} />
        )}

        {step === "results" && importResult && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Total Imported"
                value={importResult.totalImported}
                color="green"
                icon={<CheckCircle2 className="w-8 h-8" />}
              />
              <StatCard
                label="Total Skipped"
                value={importResult.totalSkipped}
                color="orange"
                icon={<XCircle className="w-8 h-8" />}
              />
              <StatCard
                label="Total Processed"
                value={importResult.totalProcessed}
                color="blue"
                icon={<FileText className="w-8 h-8" />}
              />
            </div>

            {importResult.imported.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                  Successfully Parsed Records ({importResult.imported.length})
                </h3>
                <CrmTable
                  records={importResult.imported as unknown as Record<string, string>[]}
                  maxHeight="300px"
                />
              </div>
            )}

            {importResult.skipped.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                  Skipped Records ({importResult.skipped.length})
                </h3>
                <div className="table-container" style={{ maxHeight: "200px" }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Row</th>
                        <th>Reason</th>
                        <th>Original Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.skipped.map((s) => (
                        <tr key={s.rowIndex}>
                          <td>{s.rowIndex + 1}</td>
                          <td className="text-orange-600 dark:text-orange-400">{s.reason}</td>
                          <td className="max-w-xs truncate">
                            {JSON.stringify(s.originalData).slice(0, 80)}…
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

function IntegrationCard({
  title,
  description,
  active,
  onClick,
}: {
  title: string;
  description: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const className = `text-left p-5 rounded-xl border transition-all w-full ${
    active
      ? "border-[#E8845C] bg-orange-50 dark:bg-orange-900/20 shadow-sm"
      : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-gray-300 dark:hover:border-gray-600"
  } ${onClick ? "cursor-pointer" : "cursor-default"}`;

  const content = (
    <>
      <span className="block font-semibold text-gray-900 dark:text-white">{title}</span>
      <span className="block text-sm text-gray-500 dark:text-gray-400 mt-1">{description}</span>
      {active && (
        <span className="inline-block mt-3 text-xs font-medium text-[#E8845C] bg-orange-100 dark:bg-orange-900/40 px-2 py-1 rounded-full">
          Active
        </span>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}

function ResultsSummary({
  result,
  onViewDetails,
}: {
  result: ImportResult;
  onViewDetails: () => void;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Latest Import Results
        </h2>
        <button type="button" onClick={onViewDetails} className="text-sm text-[#E8845C] hover:underline">
          View Details
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{result.totalImported}</p>
          <p className="text-sm text-gray-500">Imported</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-orange-500">{result.totalSkipped}</p>
          <p className="text-sm text-gray-500">Skipped</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">{result.totalProcessed}</p>
          <p className="text-sm text-gray-500">Processed</p>
        </div>
      </div>
    </div>
  );
}
