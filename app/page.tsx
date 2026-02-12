import { ChatInterface } from '@/components/Chat/ChatInterface';
import { SettingsPanel } from '@/components/Settings/SettingsPanel';

export default function Home() {
  return (
    <main className="flex h-screen w-full bg-black overflow-hidden">
      <SettingsPanel />
      <div className="flex-1 h-full">
        <ChatInterface />
      </div>
    </main>
  );
}
