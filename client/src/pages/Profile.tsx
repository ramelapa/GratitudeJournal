import { useState } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useGratitude } from "@/hooks/useGratitude";
import { useAuth } from "@/hooks/useAuth";
import { localStorage } from "@/lib/localStorage";
import { useToast } from "@/hooks/use-toast";
import { Download, Upload, Trash2, Settings, Bell, Moon, Share2, LogOut, User } from "lucide-react";

interface ProfileProps {
  onLogout: () => Promise<void>;
}

export default function Profile({ onLogout }: ProfileProps) {
  const { progress, entries, isOffline } = useGratitude();
  const { user, logout, isLoggingOut } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleExportData = () => {
    const data = {
      entries: localStorage.getGratitudeEntries(),
      progress: localStorage.getUserProgress(),
      exportDate: new Date().toISOString(),
      version: "1.0"
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gratitude-journal-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Data exported",
      description: "Your gratitude journal has been downloaded.",
    });
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.entries) {
          localStorage.saveGratitudeEntries(data.entries);
        }
        if (data.progress) {
          localStorage.saveUserProgress(data.progress);
        }

        toast({
          title: "Data imported",
          description: "Your gratitude journal has been restored.",
        });
        
        // Refresh the page to reload data
        window.location.reload();
      } catch (error) {
        toast({
          title: "Import failed",
          description: "The file format is not valid.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to delete all your gratitude entries? This action cannot be undone.')) {
      localStorage.clearAll();
      toast({
        title: "Data cleared",
        description: "All your data has been deleted.",
      });
      // Refresh the page
      window.location.reload();
    }
  };

  const handleShare = async () => {
    if (navigator.share && progress) {
      try {
        await navigator.share({
          title: 'My Gratitude Journey',
          text: `I've been practicing gratitude for ${progress.currentStreak} days and have written ${progress.totalEntries} entries! Join me in building a positive mindset.`,
          url: window.location.origin
        });
      } catch (error) {
        // Fallback to clipboard
        const text = `I've been practicing gratitude for ${progress.currentStreak} days and have written ${progress.totalEntries} entries! Check out this gratitude app: ${window.location.origin}`;
        navigator.clipboard.writeText(text);
        toast({
          title: "Copied to clipboard",
          description: "Share text has been copied to your clipboard.",
        });
      }
    } else {
      // Fallback for browsers without Web Share API
      const text = `I've been practicing gratitude for ${progress?.currentStreak || 0} days and have written ${progress?.totalEntries || 0} entries! Check out this gratitude app: ${window.location.origin}`;
      navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: "Share text has been copied to your clipboard.",
      });
    }
  };

  const memberSince = progress?.lastEntryDate 
    ? new Date(progress.lastEntryDate) 
    : new Date();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      
      <main className="max-w-lg mx-auto px-4 pb-20">
        <div className="pt-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Profile</h1>

          {/* User Stats */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <div className="w-10 h-10 gradient-bg rounded-full flex items-center justify-center mr-3">
                  <i className="fas fa-user text-white"></i>
                </div>
                Gratitude Explorer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Current Streak</span>
                <span className="font-semibold text-blue-500">
                  {progress?.currentStreak || 0} days
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Entries</span>
                <span className="font-semibold">
                  {progress?.totalEntries || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Longest Streak</span>
                <span className="font-semibold text-green-500">
                  {progress?.longestStreak || 0} days
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Member Since</span>
                <span className="font-semibold">
                  {memberSince.toLocaleDateString('en-US', { 
                    month: 'short', 
                    year: 'numeric' 
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* App Status */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                App Status
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${isOffline ? 'bg-orange-400' : 'bg-green-400'}`}></div>
                  <span className="text-gray-600">Connection</span>
                </div>
                <span className={`font-medium ${isOffline ? 'text-orange-600' : 'text-green-600'}`}>
                  {isOffline ? 'Offline' : 'Online'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Data Storage</span>
                <span className="font-medium text-blue-600">Local</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Entries Stored</span>
                <span className="font-medium">{entries.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Bell className="w-5 h-5 mr-3 text-gray-500" />
                  <div>
                    <p className="font-medium">Daily Reminders</p>
                    <p className="text-xs text-gray-500">Get notified to write your gratitude</p>
                  </div>
                </div>
                <Switch 
                  checked={notifications} 
                  onCheckedChange={setNotifications}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Moon className="w-5 h-5 mr-3 text-gray-500" />
                  <div>
                    <p className="font-medium">Dark Mode</p>
                    <p className="text-xs text-gray-500">Switch to dark theme</p>
                  </div>
                </div>
                <Switch 
                  checked={darkMode} 
                  onCheckedChange={setDarkMode}
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Management */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Data Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                onClick={handleExportData}
                className="w-full justify-start"
                variant="outline"
              >
                <Download className="w-4 h-4 mr-2" />
                Export Your Data
              </Button>
              
              <div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                  id="import-data"
                />
                <Button 
                  onClick={() => document.getElementById('import-data')?.click()}
                  className="w-full justify-start"
                  variant="outline"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Import Data
                </Button>
              </div>
              
              <Button 
                onClick={handleShare}
                className="w-full justify-start"
                variant="outline"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share Your Journey
              </Button>
              
              <Button 
                onClick={handleClearData}
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                variant="outline"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
            </CardContent>
          </Card>

          {/* About */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">About Gratitude</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 leading-relaxed mb-4">
                Gratitude is a Progressive Web App designed to help you build a daily practice of 
                appreciation and positive reflection. Your data is stored locally on your device 
                and works offline.
              </p>
              <div className="text-xs text-gray-500 space-y-1">
                <p>Version 1.0.0</p>
                <p>Built with ❤️ for mindful living</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
