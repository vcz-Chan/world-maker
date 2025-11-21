import React, { useState, useEffect } from 'react';
import { useWorldStore } from '@/store/world-store';
import { MessageSquare, Play, Save, Terminal, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SimulationPanel() {
    const { scenes, activeSceneId, generatedPrompt, setGeneratedPrompt } = useWorldStore();
    const [chatInput, setChatInput] = useState('');
    const [messages, setMessages] = useState<{ role: 'user' | 'system', content: string }[]>([]);
    const [isSimulating, setIsSimulating] = useState(false);

    const activeScene = scenes.find(s => s.id === activeSceneId);
    const items = activeScene?.items || [];
    const settings = activeScene?.settings || { time: 'Day', lore: '', rules: '' };
    const background = activeScene?.background || null;

    // Helper to extract archetype from content URL
    const getArchetype = (content: string) => {
        if (content.includes('char-warrior')) return 'Warrior';
        if (content.includes('char-mage')) return 'Mage';
        if (content.includes('char-rogue')) return 'Rogue';
        if (content.includes('item-gun')) return 'Gun';
        if (content.includes('item-sword')) return 'Sword';
        if (content.includes('item-bow')) return 'Bow';
        if (content.startsWith('bg-')) return 'Generic Shape';
        return 'Unknown';
    };

    // Auto-generate prompt when state changes
    useEffect(() => {
        if (!activeScene) return;

        const itemsDesc = items.map(i => {
            const archetype = getArchetype(i.content);
            const desc = i.description ? ` - Description: ${i.description}` : '';
            return `- [${i.label}] (${i.type} / ${archetype}) at (${Math.round(i.position.x)}, ${Math.round(i.position.y)})${desc}`;
        }).join('\n');

        const prompt = `
Scene: ${activeScene.label}
================================
Configuration:
- Time: ${settings.time}
- Background: ${background ? 'Custom Background' : 'Default Void'}

Items & Characters:
${itemsDesc || 'None'}

Lore:
${settings.lore || 'No specific lore defined.'}

Rules:
${settings.rules || 'Standard physics apply.'}

System Instructions:
You are the Dungeon Master / System for this world. Simulate the interactions and respond to user actions based on the above configuration.
Pay close attention to the specific archetypes (Warrior, Mage, etc.) and item descriptions when generating responses.
    `.trim();

        setGeneratedPrompt(prompt);
    }, [activeScene, items, settings, background, setGeneratedPrompt]);

    const handleSendMessage = () => {
        if (!chatInput.trim()) return;

        const newMessages = [...messages, { role: 'user' as const, content: chatInput }];
        setMessages(newMessages);
        setChatInput('');
        setIsSimulating(true);

        // Mock LLM response
        setTimeout(() => {
            const response = `[System]: I acknowledge your action "${chatInput}".\n\nBased on the current configuration (Time: ${settings.time}), and the presence of ${items.length} entities, the simulation proceeds...`;
            setMessages([...newMessages, { role: 'system', content: response }]);
            setIsSimulating(false);
        }, 1000);
    };

    const handleClearChat = () => {
        setMessages([]);
    };

    const handleSaveWorld = () => {
        const worldState = {
            scenes,
            generatedPrompt
        };
        const blob = new Blob([JSON.stringify(worldState, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `world-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between bg-card">
                <h2 className="font-bold flex items-center gap-2">
                    <Terminal className="w-5 h-5" /> Simulation
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={handleClearChat}
                        className="text-xs bg-secondary text-secondary-foreground px-3 py-1 rounded-md flex items-center gap-1 hover:opacity-90 border border-border"
                    >
                        <Trash2 className="w-3 h-3" /> Clear
                    </button>
                    <button
                        onClick={handleSaveWorld}
                        className="text-xs bg-primary text-primary-foreground px-3 py-1 rounded-md flex items-center gap-1 hover:opacity-90"
                    >
                        <Save className="w-3 h-3" /> Save JSON
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-900/50">
                {/* System Prompt Preview */}
                <div className="bg-black/40 p-3 rounded-md border border-border/50">
                    <h3 className="text-xs font-mono text-muted-foreground mb-2 uppercase flex items-center gap-2">
                        <Terminal className="w-3 h-3" /> System Context
                    </h3>
                    <pre className="text-[10px] text-green-400 font-mono whitespace-pre-wrap h-40 overflow-y-auto custom-scrollbar p-2 bg-black/50 rounded">
                        {generatedPrompt}
                    </pre>
                </div>

                {/* Chat Area */}
                <div className="space-y-3">
                    {messages.length === 0 && (
                        <div className="text-center text-muted-foreground text-xs py-8 opacity-50">
                            Start the simulation by typing a message below...
                        </div>
                    )}
                    {messages.map((msg, idx) => (
                        <div key={idx} className={cn(
                            "p-3 rounded-lg text-sm max-w-[90%]",
                            msg.role === 'user' ? "bg-primary text-primary-foreground ml-auto" : "bg-secondary text-secondary-foreground mr-auto"
                        )}>
                            <p className="font-bold text-xs mb-1 opacity-70">{msg.role === 'user' ? 'You' : 'System'}</p>
                            <div className="whitespace-pre-wrap">{msg.content}</div>
                        </div>
                    ))}
                    {isSimulating && (
                        <div className="text-xs text-muted-foreground animate-pulse flex items-center gap-2">
                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                            Simulating response...
                        </div>
                    )}
                </div>
            </div>

            <div className="p-4 bg-card border-t border-border">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Interact with the world (e.g., 'The warrior attacks the tree')..."
                        className="flex-1 bg-secondary border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <button
                        onClick={handleSendMessage}
                        className="bg-primary text-primary-foreground p-2 rounded-md hover:opacity-90"
                    >
                        <Play className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
