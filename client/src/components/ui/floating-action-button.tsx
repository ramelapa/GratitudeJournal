import * as React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingActionButtonProps {
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function FloatingActionButton({ 
  onClick, 
  className,
  children 
}: FloatingActionButtonProps) {
  return (
    <Button
      onClick={onClick}
      className={cn(
        "fixed bottom-20 right-4 w-14 h-14 gradient-bg text-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-110 z-40 animate-bounce-gentle",
        className
      )}
    >
      {children || <Plus className="w-6 h-6" />}
    </Button>
  );
}
