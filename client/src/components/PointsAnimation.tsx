import { useEffect, useState } from "react";
import { Heart } from "lucide-react";

interface PointsAnimationProps {
  points: number;
  show: boolean;
  onComplete: () => void;
}

export function PointsAnimation({ points, show, onComplete }: PointsAnimationProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onComplete();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="animate-points flex items-center space-x-2 bg-white dark:bg-gray-800 rounded-full px-6 py-3 shadow-lg border-2 border-red-200">
        <Heart className="w-6 h-6 text-red-500 fill-current animate-sparkle" />
        <span className="text-xl font-bold text-red-500">+{points}</span>
        <Heart className="w-6 h-6 text-red-500 fill-current animate-sparkle" />
      </div>
    </div>
  );
}