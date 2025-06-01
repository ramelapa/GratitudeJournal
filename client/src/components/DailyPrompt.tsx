import { Button } from "@/components/ui/button";
import { useGratitude } from "@/hooks/useGratitude";
import { Lightbulb } from "lucide-react";

interface DailyPromptProps {
  onUsePrompt?: (prompt: string) => void;
}

export function DailyPrompt({ onUsePrompt }: DailyPromptProps) {
  const { dailyPrompt } = useGratitude();

  if (!dailyPrompt) {
    return (
      <div className="bg-gradient-to-r from-orange-50 to-orange-25 rounded-2xl p-6 mb-6 border border-orange-200">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <Lightbulb className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">Daily Prompt</h3>
            <p className="text-gray-700 text-sm leading-relaxed">
              What's something in your life that you're grateful for today?
            </p>
            <Button 
              variant="ghost"
              size="sm"
              className="text-orange-500 text-sm font-medium mt-3 hover:underline p-0"
              onClick={() => onUsePrompt?.("What's something in your life that you're grateful for today? ")}
            >
              Use this prompt →
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-orange-50 to-orange-25 rounded-2xl p-6 mb-6 border border-orange-200">
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
          <Lightbulb className="w-4 h-4 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-800 mb-2">Daily Prompt</h3>
          <p className="text-gray-700 text-sm leading-relaxed">
            {dailyPrompt.text}
          </p>
          <Button 
            variant="ghost"
            size="sm"
            className="text-orange-500 text-sm font-medium mt-3 hover:underline p-0"
            onClick={() => onUsePrompt?.(dailyPrompt.text + " ")}
          >
            Use this prompt →
          </Button>
        </div>
      </div>
    </div>
  );
}
