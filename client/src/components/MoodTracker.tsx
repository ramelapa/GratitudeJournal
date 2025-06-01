import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface MoodTrackerProps {
  onMoodChange: (moodData: {
    moodBefore?: number;
    moodAfter?: number;
    emotions?: string[];
    energyLevel?: number;
    stressLevel?: number;
    sleepQuality?: number;
  }) => void;
  isAfterEntry?: boolean;
  initialMoodBefore?: number;
}

interface EmotionTag {
  id: number;
  name: string;
  category: string;
  color: string;
  icon: string;
}

export function MoodTracker({ onMoodChange, isAfterEntry = false, initialMoodBefore }: MoodTrackerProps) {
  const [mood, setMood] = useState<number>(5);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [energyLevel, setEnergyLevel] = useState<number>(5);
  const [stressLevel, setStressLevel] = useState<number>(5);
  const [sleepQuality, setSleepQuality] = useState<number>(5);

  const { data: emotions = [] } = useQuery<EmotionTag[]>({
    queryKey: ['/api/emotions'],
  });

  useEffect(() => {
    const moodData = {
      ...(isAfterEntry ? { moodAfter: mood } : { moodBefore: mood }),
      emotions: selectedEmotions,
      energyLevel,
      stressLevel,
      sleepQuality,
    };
    onMoodChange(moodData);
  }, [mood, selectedEmotions, energyLevel, stressLevel, sleepQuality, isAfterEntry, onMoodChange]);

  const toggleEmotion = (emotionName: string) => {
    setSelectedEmotions(prev => 
      prev.includes(emotionName) 
        ? prev.filter(e => e !== emotionName)
        : [...prev, emotionName]
    );
  };

  const getMoodLabel = (value: number) => {
    if (value <= 2) return "Very Low";
    if (value <= 4) return "Low";
    if (value <= 6) return "Moderate";
    if (value <= 8) return "Good";
    return "Excellent";
  };

  const getStressLabel = (value: number) => {
    if (value <= 2) return "Very Relaxed";
    if (value <= 4) return "Calm";
    if (value <= 6) return "Moderate";
    if (value <= 8) return "Stressed";
    return "Very Stressed";
  };

  const getEnergyLabel = (value: number) => {
    if (value <= 2) return "Very Low";
    if (value <= 4) return "Low";
    if (value <= 6) return "Moderate";
    if (value <= 8) return "High";
    return "Very High";
  };

  const getSleepLabel = (value: number) => {
    if (value <= 2) return "Very Poor";
    if (value <= 4) return "Poor";
    if (value <= 6) return "Fair";
    if (value <= 8) return "Good";
    return "Excellent";
  };

  const groupedEmotions = emotions.reduce((acc, emotion) => {
    if (!acc[emotion.category]) {
      acc[emotion.category] = [];
    }
    acc[emotion.category].push(emotion);
    return acc;
  }, {} as Record<string, EmotionTag[]>);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">
          {isAfterEntry ? "How do you feel after reflecting?" : "How are you feeling right now?"}
        </CardTitle>
        {isAfterEntry && initialMoodBefore && (
          <p className="text-sm text-muted-foreground">
            Before: {getMoodLabel(initialMoodBefore)} ({initialMoodBefore}/10)
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Mood Scale */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">
            Overall Mood: {getMoodLabel(mood)} ({mood}/10)
          </Label>
          <Slider
            value={[mood]}
            onValueChange={(value) => setMood(value[0])}
            max={10}
            min={1}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Very Low</span>
            <span>Excellent</span>
          </div>
        </div>

        {/* Emotions */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">How are you feeling? (Select all that apply)</Label>
          {Object.entries(groupedEmotions).map(([category, categoryEmotions]) => (
            <div key={category} className="space-y-2">
              <h4 className="text-xs font-medium text-muted-foreground capitalize">{category}</h4>
              <div className="flex flex-wrap gap-2">
                {categoryEmotions.map((emotion) => (
                  <Badge
                    key={emotion.id}
                    variant={selectedEmotions.includes(emotion.name) ? "default" : "outline"}
                    className="cursor-pointer transition-colors hover:opacity-80"
                    style={{
                      backgroundColor: selectedEmotions.includes(emotion.name) ? emotion.color : undefined,
                      borderColor: emotion.color,
                    }}
                    onClick={() => toggleEmotion(emotion.name)}
                  >
                    <span className="mr-1">{emotion.icon}</span>
                    {emotion.name}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        {!isAfterEntry && (
          <>
            {/* Energy Level */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Energy Level: {getEnergyLabel(energyLevel)} ({energyLevel}/10)
              </Label>
              <Slider
                value={[energyLevel]}
                onValueChange={(value) => setEnergyLevel(value[0])}
                max={10}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Very Low</span>
                <span>Very High</span>
              </div>
            </div>

            {/* Stress Level */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Stress Level: {getStressLabel(stressLevel)} ({stressLevel}/10)
              </Label>
              <Slider
                value={[stressLevel]}
                onValueChange={(value) => setStressLevel(value[0])}
                max={10}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Very Relaxed</span>
                <span>Very Stressed</span>
              </div>
            </div>

            {/* Sleep Quality */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Last Night's Sleep: {getSleepLabel(sleepQuality)} ({sleepQuality}/10)
              </Label>
              <Slider
                value={[sleepQuality]}
                onValueChange={(value) => setSleepQuality(value[0])}
                max={10}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Very Poor</span>
                <span>Excellent</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}