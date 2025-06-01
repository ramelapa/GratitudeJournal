import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, TrendingDown, Minus, Calendar, Heart, Activity, Zap, Bed } from "lucide-react";

interface MoodAnalytics {
  id: number;
  userId: number;
  date: string;
  avgMoodBefore: number | null;
  avgMoodAfter: number | null;
  avgEnergyLevel: number | null;
  avgStressLevel: number | null;
  avgSleepQuality: number | null;
  moodImprovement: number | null;
  dominantEmotions: string;
  entryCount: number;
}

interface MoodAnalyticsDashboardProps {
  userId: number;
}

export function MoodAnalyticsDashboard({ userId }: MoodAnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");

  const getDateRange = () => {
    const endDate = new Date().toISOString().split('T')[0];
    const startDate = new Date();
    
    switch (timeRange) {
      case "7d":
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(startDate.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(startDate.getDate() - 90);
        break;
    }
    
    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate
    };
  };

  const { startDate, endDate } = getDateRange();

  const { data: analytics = [], isLoading } = useQuery<MoodAnalytics[]>({
    queryKey: [`/api/mood-analytics/${userId}`, { startDate, endDate }],
    queryFn: async () => {
      const response = await fetch(`/api/mood-analytics/${userId}?startDate=${startDate}&endDate=${endDate}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch mood analytics");
      return response.json();
    },
  });

  // Calculate overall statistics
  const validAnalytics = analytics.filter(a => a.avgMoodBefore !== null && a.avgMoodAfter !== null);
  const totalImprovement = validAnalytics.reduce((sum, a) => sum + (a.moodImprovement || 0), 0);
  const avgImprovement = validAnalytics.length > 0 ? totalImprovement / validAnalytics.length : 0;
  const consistentDays = analytics.filter(a => a.entryCount > 0).length;
  const totalEntries = analytics.reduce((sum, a) => sum + a.entryCount, 0);

  // Prepare chart data
  const chartData = analytics.map(a => ({
    date: new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    moodBefore: a.avgMoodBefore,
    moodAfter: a.avgMoodAfter,
    improvement: a.moodImprovement,
    energy: a.avgEnergyLevel,
    stress: a.avgStressLevel,
    sleep: a.avgSleepQuality,
    entries: a.entryCount,
  })).reverse();

  // Collect all emotions
  const allEmotions: string[] = [];
  analytics.forEach(a => {
    if (a.dominantEmotions) {
      try {
        const emotions = JSON.parse(a.dominantEmotions);
        if (Array.isArray(emotions)) {
          allEmotions.push(...emotions);
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }
  });

  const emotionCounts = allEmotions.reduce((acc, emotion) => {
    acc[emotion] = (acc[emotion] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topEmotions = Object.entries(emotionCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 8)
    .map(([emotion, count]) => ({ name: emotion, value: count }));

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0', '#87d068', '#ffb347'];

  const getImprovementIcon = () => {
    if (avgImprovement > 0.5) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (avgImprovement < -0.5) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };

  const getImprovementColor = () => {
    if (avgImprovement > 0.5) return "text-green-600";
    if (avgImprovement < -0.5) return "text-red-600";
    return "text-gray-600";
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selection */}
      <div className="flex gap-2">
        {(["7d", "30d", "90d"] as const).map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange(range)}
          >
            {range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : "90 Days"}
          </Button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Mood Improvement</p>
                <p className={`text-2xl font-bold flex items-center gap-1 ${getImprovementColor()}`}>
                  {getImprovementIcon()}
                  {avgImprovement > 0 ? "+" : ""}{avgImprovement.toFixed(1)}
                </p>
              </div>
              <Heart className="h-8 w-8 text-pink-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Consistent Days</p>
                <p className="text-2xl font-bold text-blue-600">{consistentDays}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Entries</p>
                <p className="text-2xl font-bold text-green-600">{totalEntries}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Daily Entries</p>
                <p className="text-2xl font-bold text-purple-600">
                  {consistentDays > 0 ? (totalEntries / consistentDays).toFixed(1) : "0"}
                </p>
              </div>
              <Zap className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="mood" className="space-y-4">
        <TabsList>
          <TabsTrigger value="mood">Mood Trends</TabsTrigger>
          <TabsTrigger value="wellness">Wellness Metrics</TabsTrigger>
          <TabsTrigger value="emotions">Emotions</TabsTrigger>
          <TabsTrigger value="correlation">Correlations</TabsTrigger>
        </TabsList>

        <TabsContent value="mood" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mood Before vs After Gratitude Practice</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[1, 10]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="moodBefore" stroke="#ff7c7c" name="Before" strokeWidth={2} />
                  <Line type="monotone" dataKey="moodAfter" stroke="#82ca9d" name="After" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Daily Mood Improvement</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="improvement" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wellness" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Wellness Metrics Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[1, 10]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="energy" stroke="#ffc658" name="Energy" strokeWidth={2} />
                  <Line type="monotone" dataKey="stress" stroke="#ff7c7c" name="Stress" strokeWidth={2} />
                  <Line type="monotone" dataKey="sleep" stroke="#8dd1e1" name="Sleep Quality" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="emotions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Most Common Emotions</CardTitle>
            </CardHeader>
            <CardContent>
              {topEmotions.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-4">
                  {topEmotions.map((emotion, index) => (
                    <Badge
                      key={emotion.name}
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      className="text-white"
                    >
                      {emotion.name} ({emotion.value})
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">No emotion data available for this period.</p>
              )}

              {topEmotions.length > 0 && (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={topEmotions}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {topEmotions.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="correlation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Insights & Correlations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {validAnalytics.length > 0 ? (
                <div className="space-y-3">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-800">Gratitude Practice Impact</h4>
                    <p className="text-sm text-blue-600 mt-1">
                      Your gratitude practice has improved your mood by an average of {avgImprovement.toFixed(1)} points.
                      {avgImprovement > 0.5 && " This shows a significant positive impact!"}
                      {avgImprovement < -0.5 && " Consider exploring what might be affecting your mood."}
                    </p>
                  </div>

                  <div className="p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-800">Consistency Streak</h4>
                    <p className="text-sm text-green-600 mt-1">
                      You've been consistent for {consistentDays} out of {timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90} days 
                      ({((consistentDays / (timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90)) * 100).toFixed(0)}%).
                      {consistentDays / (timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90) > 0.8 && " Excellent consistency!"}
                    </p>
                  </div>

                  {topEmotions.length > 0 && (
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-medium text-purple-800">Emotional Patterns</h4>
                      <p className="text-sm text-purple-600 mt-1">
                        Your most common emotion is "{topEmotions[0].name}". 
                        {topEmotions[0].name.toLowerCase().includes("grat") && " Gratitude is your dominant emotion - this is wonderful!"}
                        {topEmotions[0].name.toLowerCase().includes("happy") && " Happiness dominates your emotional state - keep it up!"}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">
                    Start tracking your mood with gratitude entries to see insights here.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}