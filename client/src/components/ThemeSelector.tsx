import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Palette } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

interface ThemeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ThemeSelector({ isOpen, onClose }: ThemeSelectorProps) {
  const { theme, setTheme, themes } = useTheme();

  const handleThemeChange = (themeId: string) => {
    setTheme(themeId as any);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Palette className="w-5 h-5 mr-2" />
            Choose Your Theme
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-2 gap-4 mt-4">
          {themes.map((themeOption) => (
            <Button
              key={themeOption.id}
              variant="outline"
              className={`relative h-auto p-4 flex flex-col items-start space-y-2 hover:border-primary transition-colors ${
                theme === themeOption.id ? 'border-primary bg-primary/5' : ''
              }`}
              onClick={() => handleThemeChange(themeOption.id)}
            >
              {theme === themeOption.id && (
                <Check className="absolute top-2 right-2 w-4 h-4 text-primary" />
              )}
              
              <div className={`w-full h-8 rounded-lg ${themeOption.preview} mb-2`}></div>
              
              <div className="text-left">
                <p className="font-medium text-sm">{themeOption.name}</p>
                <p className="text-xs text-muted-foreground">{themeOption.description}</p>
              </div>
            </Button>
          ))}
        </div>
        
        <div className="flex justify-end mt-6">
          <Button onClick={onClose}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}