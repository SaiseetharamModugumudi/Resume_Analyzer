"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, FileSpreadsheet, X, Info } from "lucide-react";
import { clsx } from "clsx";
import { downloadSampleCsv, formatFileSize } from "@/lib/api";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  onRemove: () => void;
  disabled?: boolean;
}

export function FileUpload({
  onFileSelect,
  selectedFile,
  onRemove,
  disabled,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      if (disabled) return;

      const file = e.dataTransfer.files[0];
      if (file && file.name.toLowerCase().endsWith(".csv")) {
        onFileSelect(file);
      }
    },
    [disabled, onFileSelect]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  if (selectedFile) {
    return (
      <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-800/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <FileSpreadsheet className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{selectedFile.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>
          {!disabled && (
            <button
              onClick={onRemove}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              aria-label="Remove file"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={clsx(
          "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all",
          isDragging
            ? "border-[#E8845C] bg-orange-50 dark:bg-orange-900/20"
            : "border-gray-300 dark:border-gray-600 hover:border-[#E8845C] hover:bg-gray-50 dark:hover:bg-gray-800/50",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />
        <div className="flex flex-col items-center gap-3">
          <div className="p-3 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <Upload className="w-8 h-8 text-gray-500 dark:text-gray-400" />
          </div>
          <div>
            <p className="text-gray-700 dark:text-gray-300 font-medium">
              Drop your CSV file here or click to browse files
            </p>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-sm text-gray-500 dark:text-gray-400">
              <Info className="w-4 h-4" />
              <span>Supported file: .csv (max 5MB)</span>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
        Required headers: created_at, name, email, country_code, mobile_without_country_code,
        company, city, state, country, lead_owner, crm_status, crm_note. Template includes
        default + custom CRM fields to reduce upload errors.
      </p>

      <button
        onClick={(e) => {
          e.stopPropagation();
          downloadSampleCsv();
        }}
        className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-900/30 border border-teal-200 dark:border-teal-800 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Download Sample CSV Template
      </button>
    </div>
  );
}
