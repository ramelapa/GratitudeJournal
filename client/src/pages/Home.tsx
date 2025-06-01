import { useState } from "react";
import { Header } from "@/components/Header";
import { DailyStreak } from "@/components/DailyStreak";
import { QuickEntry } from "@/components/QuickEntry";
import { RecentEntries } from "@/components/RecentEntries";
import { InsightsPreview } from "@/components/InsightsPreview";
import { DailyPrompt } from "@/components/DailyPrompt";
import { MotivationalQuote } from "@/components/MotivationalQuote";
import { FloatingActionButton } from "@/components/ui/floating-action-button";
import { QuickEntryModal } from "@/components/QuickEntryModal";

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState("");

  const handleUsePrompt = (promptText: string) => {
    setModalContent(promptText);
    setIsModalOpen(true);
  };

  return (
    <>
      <Header />
      
      <main className="max-w-lg mx-auto px-4 pb-20">
        <DailyStreak />
        <MotivationalQuote />
        <QuickEntry />
        <RecentEntries onViewAll={() => onNavigate('journal')} />
        <InsightsPreview onViewDetails={() => onNavigate('insights')} />
        <DailyPrompt onUsePrompt={handleUsePrompt} />
      </main>

      <FloatingActionButton onClick={() => setIsModalOpen(true)} />
      
      <QuickEntryModal 
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setModalContent("");
        }}
        initialContent={modalContent}
      />
    </>
  );
}
