import { Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onSettingsClick?: () => void;
}

export function Header({ onSettingsClick }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center">
            <i className="fas fa-heart text-white text-sm"></i>
          </div>
          <h1 className="text-xl font-semibold text-gray-800">Gratitude</h1>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          className="rounded-full hover:bg-gray-100"
          onClick={onSettingsClick}
        >
          <Settings className="h-5 w-5 text-gray-600" />
        </Button>
      </div>
    </header>
  );
}
