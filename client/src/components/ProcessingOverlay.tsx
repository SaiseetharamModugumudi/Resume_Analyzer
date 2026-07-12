"use client";

import { Loader2 } from "lucide-react";

interface ProcessingOverlayProps {
  progress: number;
  message?: string;
}

export function ProcessingOverlay({
  progress,
  message = "AI is mapping your CSV fields to CRM format...",
}: ProcessingOverlayProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="relative mb-6">
        <Loader2 className="w-12 h-12 text-[#E8845C] animate-spin" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Processing Import
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">{message}</p>
      <div className="w-full max-w-xs">
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#E8845C] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center mt-2">
          {Math.round(progress)}% complete
        </p>
      </div>
    </div>
  );
}
