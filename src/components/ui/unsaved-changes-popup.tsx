import { Save, X } from "lucide-react";
import { Button } from "./button";

interface UnsavedChangesPopupProps {
  onSave: () => void;
  onDiscard: () => void;
  saving?: boolean;
}

export function UnsavedChangesPopup({ onSave, onDiscard, saving }: UnsavedChangesPopupProps) {
  return (
    <div className="fixed bottom-4 left-4 right-4 md:bottom-6 md:left-1/2 md:-translate-x-1/2 z-50 md:w-full md:max-w-lg md:px-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2.5 md:p-3 animate-in slide-in-from-bottom-5">
        <div className="flex items-center gap-3 md:gap-6">
          <div className="flex-1 min-w-0">
            <h3 className="text-gray-900 dark:text-white font-semibold text-sm leading-tight">You have unsaved changes</h3>
            <p className="text-gray-600 dark:text-gray-400 text-xs leading-tight mt-0.5">Save your changes</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              onClick={onDiscard}
              disabled={saving}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 h-8 px-2.5 md:px-3"
            >
              <X className="w-4 h-4 md:mr-1" />
              <span className="hidden md:inline">Discard</span>
            </Button>
            <Button
              onClick={onSave}
              disabled={saving}
              className="bg-blue-500 hover:bg-blue-600 text-white h-8 px-2.5 md:px-3"
            >
              <Save className="w-4 h-4 md:mr-1" />
              <span className="hidden md:inline">{saving ? "Saving..." : "Save"}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
