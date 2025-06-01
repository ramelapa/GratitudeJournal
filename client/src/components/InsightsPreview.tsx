import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useGratitude } from "@/hooks/useGratitude";

interface InsightsPreviewProps {
  onViewDetails?: () => void;
}

export function InsightsPreview({ onViewDetails }: InsightsPreviewProps) {
  const { stats, progress } = useGratitude();
  const chartRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (chartRef.current && stats?.weeklyActivity && window.Chart) {
      const ctx = chartRef.current.getContext('2d');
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
            data: stats.weeklyActivity.map(day => day.count),
            borderColor: '#6B73FF',
            backgroundColor: 'rgba(107, 115, 255, 0.1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
          },
          scales: {
            x: { display: false },
            y: { display: false }
          },
          elements: {
            point: { radius: 0 }
          }
        }
      });
    }
  }, [stats]);

  if (!stats || !progress) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Your Insights</h2>
        <div className="animate-pulse">
          <div className="bg-gray-200 rounded-xl h-32 mb-4"></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
            <div className="text-center">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
            <div className="text-center">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Your Insights</h2>
        <Button 
          variant="ghost" 
          size="sm"
          className="text-sm text-blue-500 font-medium hover:underline"
          onClick={onViewDetails}
        >
          View Details
        </Button>
      </div>
      
      {/* Mini Chart */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-4">
        <canvas 
          ref={chartRef}
          width={300} 
          height={120}
          className="w-full h-20"
        />
      </div>
      
      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-500">{progress.totalEntries}</p>
          <p className="text-xs text-gray-600">Total Entries</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-500">{progress.longestStreak}</p>
          <p className="text-xs text-gray-600">Longest Streak</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-orange-500">{stats.favoriteCategory}</p>
          <p className="text-xs text-gray-600">Top Category</p>
        </div>
      </div>
    </div>
  );
}
