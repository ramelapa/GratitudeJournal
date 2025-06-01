import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Quote, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export function MotivationalQuote() {
  const [refreshKey, setRefreshKey] = useState(0);

  const { data: quote, isLoading } = useQuery({
    queryKey: ['/api/quotes/random', refreshKey],
    queryFn: async () => {
      const response = await fetch('/api/quotes/random');
      if (!response.ok) throw new Error('Failed to fetch quote');
      return response.json();
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-6 border border-indigo-200 dark:border-indigo-800">
        <div className="animate-pulse">
          <div className="flex items-center mb-3">
            <div className="w-8 h-8 bg-indigo-200 rounded-full mr-3"></div>
            <div className="h-5 bg-indigo-200 rounded w-32"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-indigo-200 rounded w-full"></div>
            <div className="h-4 bg-indigo-200 rounded w-3/4"></div>
          </div>
          <div className="h-3 bg-indigo-200 rounded w-24 mt-3"></div>
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-6 border border-indigo-200 dark:border-indigo-800">
        <div className="flex items-center justify-between">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-indigo-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <Quote className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Daily Inspiration</h3>
              <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                "Gratitude is not only the greatest of virtues but the parent of all others."
              </p>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium">— Cicero</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            className="text-indigo-500 hover:text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/30"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl p-6 mb-6 border border-indigo-200 dark:border-indigo-800">
      <div className="flex items-center justify-between">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-indigo-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <Quote className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Daily Inspiration</h3>
            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
              "{quote.text}"
            </p>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-2 font-medium">— {quote.author}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRefresh}
          className="text-indigo-500 hover:text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/30"
        >
          <RefreshCw className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}