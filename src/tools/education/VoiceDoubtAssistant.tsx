import { VoiceAssistantPanel } from '@/src/components/VoiceAssistantPanel';
import { useApp } from '@/src/context/AppContext';

export default function VoiceDoubtAssistant() {
  const { recordToolUse } = useApp();

  const handleOpenTool = (toolId: string) => {
    recordToolUse(toolId);
    window.location.hash = `#tool/${toolId}`;
  };

  return <VoiceAssistantPanel mode="embedded" onOpenTool={handleOpenTool} />;
}
