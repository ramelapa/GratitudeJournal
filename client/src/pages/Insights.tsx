import { useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGratitude } from "@/hooks/useGratitude";

export default function Insights() {
  const { stats, progress, categories } = useGratitude();
  const weeklyChartRef = useRef<HTMLCanvasElement>(null);
  const categoryChartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (weeklyChartRef.current && stats?.weeklyActivity && window.Chart) {
      const ctx = weeklyChartRef.current.getContext('2d');
      if (!ctx) return;

      // Destroy existing chart if it exists
      const existingChart = window.Chart.getChart(ctx);
      if (existingChart) {
        existingChart.destroy();
      }

      new window.Chart(ctx, {
        type: 'line',
        data: {
          labels: stats.weeklyActivity.map(day => day.day),
          datasets: [{
            label: 'Gratitude Entries',
            data: stats.weeklyActivity.map(day => day.count),
            borderColor: '#6B73FF',
            backgroundColor: 'rgba(107, 115, 255, 0.1)',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#6B73FF',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#ffffff',
              titleColor: '#374151',
              bodyColor: '#6b7280',
              borderColor: '#e5e7eb',
              borderWidth: 1,
              cornerRadius: 8,
              displayColors: false,
            }
          },
          scales: {
            x: { 
              display: true,
              grid: { display: false },
              ticks: { color: '#9ca3af' }
            },
            y: { 
              display: true,
              grid: { color: '#f3f4f6' },
              ticks: { 
                color: '#9ca3af',
                stepSize: 1
              }
            }
          }
        }
      });
    }
  }, [stats]);

  useEffect(() => {
    if (categoryChartRef.current && stats?.categoryStats && categories && window.Chart) {
      const ctx = categoryChartRef.current.getContext('2d');
      if (!ctx) return;

      // Destroy existing chart if it exists
      const existingChart = window.Chart.getChart(ctx);
      if (existingChart) {
        existingChart.destroy();
      }

      const categoryData = Object.entries(stats.categoryStats);
      const colors = categoryData.map(([categoryName]) => {
        const category = categories.find(cat => cat.name === categoryName);
        return category?.color || '#6B73FF';
      });

      new window.Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: categoryData.map(([name]) => name),
          datasets: [{
            data: categoryData.map(([, count]) => count),
            backgroundColor: colors,
            borderWidth: 0,
            hoverBorderWidth: 2,
            hoverBorderColor: '#ffffff',
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 20,
                usePointStyle: true,
                pointStyle: 'circle',
                font: {
                  size: 12
                }
              }
            },
            tooltip: {
              backgroundColor: '#ffffff',
              titleColor: '#374151',
              bodyColor: '#6b7280',
              borderColor: '#e5e7eb',
              borderWidth: 1,
              cornerRadius: 8,
            }
          }
        }
      });
    }
  }, [stats, categories]);

  if (!stats || !progress) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <Header />
        <main className="max-w-lg mx-auto px-4 pb-20">
          <div className="pt-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Insights</h1>
            <div className="animate-pulse space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-200 rounded-2xl h-24"></div>
                <div className="bg-gray-200 rounded-2xl h-24"></div>
                <div className="bg-gray-200 rounded-2xl h-24"></div>
                <div className="bg-gray-200 rounded-2xl h-24"></div>
              </div>
              <div className="bg-gray-200 rounded-2xl h-64"></div>
              <div className="bg-gray-200 rounded-2xl h-64"></div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      
      <main className="max-w-lg mx-auto px-4 pb-20">
        <div className="pt-4">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Your Insights</h1>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-500 mb-1">
                  {progress.currentStreak}
                </div>
                <div className="text-xs text-gray-600">Current Streak</div>
                <div className="text-xs text-gray-500">days</div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-500 mb-1">
                  {progress.longestStreak}
                </div>
                <div className="text-xs text-gray-600">Longest Streak</div>
                <div className="text-xs text-gray-500">days</div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-500 mb-1">
                  {progress.totalEntries}
                </div>
                <div className="text-xs text-gray-600">Total Entries</div>
                <div className="text-xs text-gray-500">gratitudes</div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-lg font-bold text-orange-500 mb-1">
                  {stats.favoriteCategory}
                </div>
                <div className="text-xs text-gray-600">Top Category</div>
                <div className="text-xs text-gray-500">most used</div>
              </CardContent>
            </Card>
          </div>

          {/* Weekly Activity Chart */}
          <Card className="border-0 shadow-sm mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Weekly Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <canvas ref={weeklyChartRef} />
              </div>
            </CardContent>
          </Card>

          {/* Category Distribution */}
          {Object.keys(stats.categoryStats).length > 0 && (
            <Card className="border-0 shadow-sm mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Category Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <canvas ref={categoryChartRef} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Insights Summary */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Your Journey</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-fire text-blue-500 text-sm"></i>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    {progress.currentStreak > 0 
                      ? `You're on a ${progress.currentStreak}-day streak! Keep it going!`
                      : "Start your gratitude journey today!"
                    }
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Daily practice builds lasting happiness
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-heart text-green-500 text-sm"></i>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">
                    You've written {progress.totalEntries} gratitude {progress.totalEntries === 1 ? 'entry' : 'entries'}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Each entry strengthens your positive mindset
                  </p>
                </div>
              </div>
              
              {progress.longestStreak > 0 && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-trophy text-orange-500 text-sm"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Your best streak was {progress.longestStreak} days
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      You can reach it again and go even further!
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
