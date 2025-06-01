import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { quickTemplates } from "@/lib/prompts";
import { useGratitude } from "@/hooks/useGratitude";
import { useToast } from "@/hooks/use-toast";

interface QuickEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialContent?: string;
}

export function QuickEntryModal({ isOpen, onClose, initialContent = "" }: QuickEntryModalProps) {
  const [content, setContent] = useState(initialContent);
  const [selectedCategory, setSelectedCategory] = useState("Personal");
  const [showCustomEntry, setShowCustomEntry] = useState(false);
  const { categories, createEntry, isCreating } = useGratitude();
  const { toast } = useToast();

  useEffect(() => {
    if (initialContent) {
      setContent(initialContent);
      setShowCustomEntry(true);
    } else {
      setContent("");
      setShowCustomEntry(false);
    }
  }, [initialContent, isOpen]);

  const handleTemplateClick = (template: any) => {
    setContent(template.prompt);
    setShowCustomEntry(true);
  };

  const handleSubmit = () => {
    if (!content.trim()) {
      toast({
        title: "Entry required",
        description: "Please write something you're grateful for.",
        variant: "destructive",
      });
      return;
    }

    createEntry({
      userId: 1, // Mock user ID
      content: content.trim(),
      category: selectedCategory,
      isFavorite: 0
    });

    setContent("");
    setShowCustomEntry(false);
    onClose();
    
    toast({
      title: "Gratitude saved!",
      description: "Your gratitude entry has been recorded.",
    });
  };

  const handleClose = () => {
    setContent("");
    setShowCustomEntry(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg mx-4 p-0 overflow-hidden rounded-t-3xl sm:rounded-3xl">
        <div className="p-6">
          <DialogHeader className="flex flex-row items-center justify-between space-y-0 mb-6">
            <DialogTitle className="text-xl font-semibold text-gray-800">
              Quick Gratitude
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
