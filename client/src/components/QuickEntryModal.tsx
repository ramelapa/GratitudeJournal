import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, Heart } from "lucide-react";
import { quickTemplates } from "@/lib/prompts";
import { useGratitude } from "@/hooks/useGratitude";
import { useToast } from "@/hooks/use-toast";
import { MoodTracker } from "@/components/MoodTracker";

interface QuickEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContent?: string;
}

export function QuickEntryModal({ isOpen, onClose, initialContent = "" }: QuickEntryModalProps) {
  const [content, setContent] = useState(initialContent);
  const [selectedCategory, setSelectedCategory] = useState("Personal");
  const [showCustomEntry, setShowCustomEntry] = useState(false);
  const [moodData, setMoodData] = useState<any>({});
  const [showAfterMood, setShowAfterMood] = useState(false);
  const [step, setStep] = useState<"mood" | "entry" | "after-mood">("mood");
  const { categories, createEntry, isCreating } = useGratitude();
  const { toast } = useToast();

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
      setShowCustomEntry(true);
      setStep("entry");
    } else {
      setContent("");
      setShowCustomEntry(false);
      setStep("mood");
    }
    setMoodData({});
    setShowAfterMood(false);
  }, [initialContent, isOpen]);

  const handleTemplateClick = (template: any) => {
    setContent(template.prompt);
    setShowCustomEntry(true);
  };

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
      await createEntry({
        userId: 1,
        content: content.trim(),
        category: selectedCategory,
        isFavorite: 0,
        ...moodData,
      });

      // Show after-mood tracking if we have before mood
      if (moodData.moodBefore && !showAfterMood) {
        setShowAfterMood(true);
        setStep("after-mood");
        return;
      }

      toast({
        title: "Gratitude saved!",
        description: "Your gratitude entry has been recorded.",
      });

      handleClose();
    } catch (error) {
      console.error("Error creating entry:", error);
      toast({
        title: "Error",
        description: "Failed to save your gratitude entry. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAfterMoodSubmit = () => {
    toast({
      title: "Mood tracking complete!",
      description: "Thank you for tracking your mood. Your data helps us understand the impact of gratitude.",
    });
    handleClose();
  };

  const handleClose = () => {
    setContent("");
    setSelectedCategory("Personal");
    setShowCustomEntry(false);
    setMoodData({});
    setShowAfterMood(false);
    setStep("mood");
    onClose();
  };

  const handleMoodChange = (newMoodData: any) => {
    setMoodData(prev => ({ ...prev, ...newMoodData }));
  };

  const handleContinueToEntry = () => {
    if (!moodData.moodBefore) {
      toast({
        title: "Mood required",
        description: "Please track your current mood before continuing.",
        variant: "destructive",
      });
      return;
    }
    setStep("entry");
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg mx-4 p-0 overflow-hidden rounded-t-3xl sm:rounded-3xl">
        <div className="p-6">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 mb-6">
            <DialogTitle className="text-xl font-semibold text-gray-800 flex items-center gap-2">
              {step === "mood" && (
                <>
                  <Heart className="h-5 w-5 text-pink-500" />
                  How are you feeling?
                </>
              )}
              {step === "entry" && "What are you grateful for?"}
              {step === "after-mood" && (
                <>
                  <Heart className="h-5 w-5 text-green-500" />
                  How do you feel now?
                </>
              )}
            </DialogTitle>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </Button>
          </DialogHeader>
          
          {!showCustomEntry ? (
            <>
              {/* Quick Templates */}
              <div className="space-y-3 mb-6">
                <p className="text-sm font-medium text-gray-700 mb-3">Quick Templates</p>
                {quickTemplates.slice(0, 3).map((template) => (
                  <Button
                    key={template.id}
                    variant="outline"
                    className="w-full text-left p-4 h-auto justify-start hover:bg-blue-50 hover:border-blue-200 transition-all"
                    onClick={() => handleTemplateClick(template)}
                  >
                    <div>
                      <p className="text-sm text-gray-800 font-medium">{template.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{template.subtitle}</p>
                    </div>
                  </Button>
                ))}
              </div>
              
              <Button 
                onClick={() => setShowCustomEntry(true)}
                className="w-full gradient-bg text-white py-4 rounded-xl font-medium"
              >
                <i className="fas fa-edit mr-2"></i>Write Custom Entry
              </Button>
            </>
          ) : (
            <>
              {/* Custom Entry Form */}
              <div className="space-y-4">
                <div className="relative">
                  <Textarea 
                    placeholder="What are you grateful for today?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full h-32 p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    maxLength={280}
                    autoFocus
                  />
                  <div className="absolute bottom-2 right-2 text-xs text-gray-400">
                    {content.length}/280
                  </div>
                </div>
                
                {/* Category Selection */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Category</p>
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
                </div>
                
                <div className="flex gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => setShowCustomEntry(false)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={isCreating || !content.trim()}
                    className="flex-1 gradient-bg text-white hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {isCreating ? "Saving..." : "Save Entry"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
