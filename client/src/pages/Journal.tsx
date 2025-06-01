import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGratitude } from "@/hooks/useGratitude";
import { Heart, Search, Filter } from "lucide-react";

export default function Journal() {
  const { entries, categories, toggleFavorite } = useGratitude();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || entry.category === selectedCategory;
    const matchesFavorites = !showFavoritesOnly || entry.isFavorite === 1;
    
    return matchesSearch && matchesCategory && matchesFavorites;
  });

  const getCategoryColor = (categoryName: string) => {
    const category = categories.find(cat => cat.name === categoryName);
    return category?.color || '#6B73FF';
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      
      <main className="max-w-lg mx-auto px-4 pb-20">
        <div className="pt-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Your Journal</h1>
            <div className="text-sm text-gray-500">
              {filteredEntries.length} {filteredEntries.length === 1 ? 'entry' : 'entries'}
            </div>
          </div>

          {/* Search and Filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search your gratitude entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-3">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.name}>
                      <div className="flex items-center">
                        <i className={`${category.icon} mr-2 text-sm`}></i>
                        {category.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant={showFavoritesOnly ? "default" : "outline"}
                size="icon"
                onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                className={showFavoritesOnly ? "bg-orange-500 hover:bg-orange-600" : ""}
              >
                <Heart className={`w-4 h-4 ${showFavoritesOnly ? 'fill-current' : ''}`} />
              </Button>
            </div>
          </div>
        </div>

        {/* Entries List */}
        {filteredEntries.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
            <i className="fas fa-search text-4xl text-gray-300 mb-4"></i>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No entries found</h3>
            <p className="text-gray-500">
              {searchTerm || selectedCategory !== "all" || showFavoritesOnly
                ? "Try adjusting your search filters"
                : "Start writing your first gratitude entry!"
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((entry) => (
              <div 
                key={entry.id} 
                className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 animate-fade-in"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span 
                      className="text-xs px-3 py-1 rounded-full font-medium"
                      style={{ 
                        backgroundColor: `${getCategoryColor(entry.category)}15`,
                        color: getCategoryColor(entry.category)
                      }}
                    >
                      {entry.category}
                    </span>
                    <div className="text-xs text-gray-500">
                      {formatTime(entry.createdAt)}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`transition-colors ${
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
                
                <p className="text-gray-800 leading-relaxed mb-3">
                  {entry.content}
                </p>
                
                <div className="text-xs text-gray-500 font-medium">
                  {formatDate(entry.createdAt)}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
