import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGratitude } from "@/hooks/useGratitude";
import { useToast } from "@/hooks/use-toast";
import { PointsAnimation } from "@/components/PointsAnimation";

export function QuickEntry() {
  const [content, setContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Personal");
  const [showPointsAnimation, setShowPointsAnimation] = useState(false);
  const [pointsAwarded, setPointsAwarded] = useState(0);
  const { categories, createEntry, isCreating, entries } = useGratitude();
  const { toast } = useToast();

  const todayEntries = entries.filter(entry => {
    const entryDate = new Date(entry.createdAt).toISOString().split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    return entryDate === today;
  }).length;

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast({
        title: "Entry required",
        description: "Please write something you're grateful for.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await new Promise((resolve, reject) => {
        createEntry({
          userId: 1, // Mock user ID
          content: content.trim(),
          category: selectedCategory,
          isFavorite: 0
        }, {
          onSuccess: (data: any) => resolve(data),
          onError: (error: any) => reject(error)
        });
      });

      const points = (result as any)?.pointsAwarded || 15;
      setPointsAwarded(points);
      setShowPointsAnimation(true);
      setContent("");
      
      toast({
        title: "Gratitude saved!",
        description: `Your gratitude entry has been recorded. +${points} heart points!`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save your gratitude entry.",
        variant: "destructive",
      });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Today's Gratitude</h2>
        <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full font-medium">
          {todayEntries} entries
        </span>
      </div>
      
      <div className="space-y-4">
        <div className="relative">
          <Textarea 
            placeholder="What are you grateful for today?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full h-20 p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            maxLength={280}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-400">
            {content.length}/280
          </div>
        </div>
        
        {/* Category Selection */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.name ? "default" : "outline"}
              size="sm"
              className={`rounded-full text-sm transition-all ${
                selectedCategory === category.name
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-blue-500 hover:text-white'
              }`}
              onClick={() => setSelectedCategory(category.name)}
            >
              <i className={`${category.icon} text-xs mr-1`}></i>
              {category.name}
            </Button>
          ))}
        </div>
        
        <Button 
          onClick={handleSubmit}
          disabled={isCreating || !content.trim()}
          className="w-full gradient-bg text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all transform hover:scale-105 disabled:transform-none disabled:opacity-50"
        >
          <i className="fas fa-plus mr-2"></i>
          {isCreating ? "Saving..." : "Add Gratitude"}
        </Button>
      </div>

      <PointsAnimation 
        points={pointsAwarded}
        show={showPointsAnimation}
        onComplete={() => setShowPointsAnimation(false)}
      />
    </div>
  );
}
