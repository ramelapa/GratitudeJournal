import { Button } from "@/components/ui/button";
import { useGratitude } from "@/hooks/useGratitude";
import { Heart } from "lucide-react";

interface RecentEntriesProps {
  onViewAll?: () => void;
}

export function RecentEntries({ onViewAll }: RecentEntriesProps) {
  const { entries, toggleFavorite, categories } = useGratitude();

  const recentEntries = entries.slice(0, 3);

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find(cat => cat.name === categoryName);
    return category?.color || '#6B73FF';
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - new Date(date).getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  if (recentEntries.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Entries</h2>
        <div className="text-center py-8">
          <i className="fas fa-heart text-4xl text-gray-300 mb-3"></i>
          <p className="text-gray-500 mb-4">No gratitude entries yet</p>
          <p className="text-sm text-gray-400">Start your gratitude journey by adding your first entry above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Recent Entries</h2>
        {entries.length > 3 && (
          <Button 
            variant="ghost" 
            size="sm"
            className="text-sm text-blue-500 font-medium hover:underline"
            onClick={onViewAll}
          >
            View All
          </Button>
        )}
      </div>
      
      <div className="space-y-4">
        {recentEntries.map((entry) => (
          <div 
            key={entry.id} 
            className="border-l-4 pl-4 py-2 animate-fade-in"
            style={{ borderLeftColor: `${getCategoryColor(entry.category)}40` }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-800 text-sm leading-relaxed mb-2">
                  {entry.content}
                </p>
                <div className="flex items-center space-x-3">
                  <span 
                    className="text-xs px-2 py-1 rounded-full font-medium"
                    style={{ 
                      backgroundColor: `${getCategoryColor(entry.category)}15`,
                      color: getCategoryColor(entry.category)
                    }}
                  >
                    {entry.category}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatTimeAgo(entry.createdAt)}
                  </span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className={`ml-3 transition-colors ${
                  entry.isFavorite === 1 
                    ? 'text-orange-500 hover:text-orange-600' 
                    : 'text-gray-400 hover:text-orange-500'
                }`}
                onClick={() => toggleFavorite(entry.id)}
              >
                <Heart 
                  className={`w-4 h-4 ${entry.isFavorite === 1 ? 'fill-current' : ''}`} 
                />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
