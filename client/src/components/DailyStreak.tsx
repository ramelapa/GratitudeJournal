import { useGratitude } from "@/hooks/useGratitude";
import { Heart, Trophy, Zap } from "lucide-react";

export function DailyStreak() {
  const { progress, stats } = useGratitude();
  
  const currentDate = new Date().toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric' 
  });

  const todayEntries = stats?.weeklyActivity?.find(day => 
    day.date === new Date().toISOString().split('T')[0]
  )?.count || 0;

  const isComplete = todayEntries > 0;

  const weeklyActivity = stats?.weeklyActivity || [];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6 mt-4 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-gray-600 dark:text-gray-400 text-sm">Current Streak</p>
          <p className="text-3xl font-bold text-primary">{progress?.currentStreak || 0}</p>
          <p className="text-gray-500 dark:text-gray-500 text-xs">days</p>
        </div>
        <div className="text-right">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Today</p>
          <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">{currentDate}</p>
          <div className="flex items-center mt-2">
            {isComplete ? (
              <>
                <i className="fas fa-check-circle text-green-500 text-lg mr-2"></i>
                <span className="text-sm text-green-500 font-medium">Complete</span>
              </>
            ) : (
              <>
                <i className="fas fa-clock text-gray-400 text-lg mr-2"></i>
                <span className="text-sm text-gray-400 font-medium">Pending</span>
              </>
            )}
          </div>
        </div>
      </div>
      
      {/* Gamification Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center bg-red-50 dark:bg-red-900/20 rounded-xl p-3">
          <Heart className="w-5 h-5 text-red-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-red-500">{progress?.totalPoints || 0}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Heart Points</p>
        </div>
        <div className="text-center bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-3">
          <Trophy className="w-5 h-5 text-yellow-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-yellow-500">Level {progress?.level || 1}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Current Level</p>
        </div>
        <div className="text-center bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
          <Zap className="w-5 h-5 text-blue-500 mx-auto mb-1" />
          <p className="text-lg font-bold text-blue-500">{progress?.totalEntries || 0}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">Total Entries</p>
        </div>
      </div>
      
      {/* Weekly Progress */}
      <div className="flex justify-between items-end h-12 bg-gray-50 rounded-lg p-2 mb-4">
        {weeklyActivity.map((day, index) => {
          const height = day.count > 0 ? Math.max(20, Math.min(100, (day.count / 5) * 100)) : 20;
          const isToday = day.date === new Date().toISOString().split('T')[0];
          const hasEntries = day.count > 0;
          
          return (
            <div key={day.date} className="flex flex-col items-center">
              <div 
                className={`w-2 rounded-full mb-1 ${
                  hasEntries 
                    ? isToday 
                      ? 'bg-green-500' 
                      : 'bg-blue-500'
                    : 'bg-gray-300'
                }`}
                style={{ height: `${height}%` }}
              />
              <span className={`text-xs ${
                isToday && hasEntries
                  ? 'text-green-500 font-medium'
                  : hasEntries
                  ? 'text-blue-500'
                  : 'text-gray-400'
              }`}>
                {day.day.charAt(0)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
