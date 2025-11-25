import React from 'react';
import { useWorldStore } from '@/store/world-store';
import { Settings, Clock, Scroll, Book, Type, Trash2, Crosshair, Sword, Target, ArrowRight } from 'lucide-react';

export function SettingsSidebar() {
    const {
        scenes,
        activeSceneId,
        selectedItemId,
        updateSceneSettings,
        updateItem,
        removeItem,
        setActiveScene
    } = useWorldStore();

    const activeScene = scenes.find(s => s.id === activeSceneId);
    const selectedItem = activeScene?.items.find(i => i.id === selectedItemId);

    if (!activeScene) {
        return (
            <div className="w-80 h-full bg-card border-l border-border p-4 flex items-center justify-center text-muted-foreground text-sm">
                Select a scene to configure settings
            </div>
        );
    }

    if (selectedItem) {
        return (
            <div className="w-80 h-full bg-card border-l border-border p-4 flex flex-col gap-6 overflow-y-auto">
                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Type className="w-5 h-5" />
                    Item Settings
                </h2>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Label</label>
                        <input
                            type="text"
                            value={selectedItem.label}
                            onChange={(e) => updateItem(activeScene.id, selectedItem.id, { label: e.target.value })}
                            className="w-full bg-secondary border border-border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>

                    {selectedItem.linkedSceneId && (
                        <button
                            onClick={() => setActiveScene(selectedItem.linkedSceneId!)}
                            className="w-full bg-purple-600 text-white hover:bg-purple-700 p-2 rounded-md flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                        >
                            <ArrowRight className="w-4 h-4" /> Enter Scene
                        </button>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Appearance</label>
                        <div className="grid grid-cols-3 gap-2">
                            {selectedItem.type === 'character' && (
                                <>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: "url('/assets/char-warrior.png')" })}
                                        className="aspect-square rounded-md border border-border overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                                        title="Warrior"
                                    >
                                        <img src="/assets/char-warrior.png" alt="Warrior" className="w-full h-full object-cover" />
                                    </button>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: "url('/assets/char-mage.png')" })}
                                        className="aspect-square rounded-md border border-border overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                                        title="Mage"
                                    >
                                        <img src="/assets/char-mage.png" alt="Mage" className="w-full h-full object-cover" />
                                    </button>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: "url('/assets/char-rogue.png')" })}
                                        className="aspect-square rounded-md border border-border overflow-hidden hover:ring-2 hover:ring-primary transition-all"
                                        title="Rogue"
                                    >
                                        <img src="/assets/char-rogue.png" alt="Rogue" className="w-full h-full object-cover" />
                                    </button>
                                </>
                            )}
                            {selectedItem.type === 'item' && (
                                <>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: 'icon:gun' })}
                                        className="aspect-square rounded-md border border-border flex items-center justify-center bg-secondary hover:ring-2 hover:ring-primary transition-all"
                                        title="Gun"
                                    >
                                        <Crosshair className="w-8 h-8 text-foreground" />
                                    </button>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: 'icon:sword' })}
                                        className="aspect-square rounded-md border border-border flex items-center justify-center bg-secondary hover:ring-2 hover:ring-primary transition-all"
                                        title="Sword"
                                    >
                                        <Sword className="w-8 h-8 text-foreground" />
                                    </button>
                                    <button
                                        onClick={() => updateItem(activeScene.id, selectedItem.id, { content: 'icon:bow' })}
                                        className="aspect-square rounded-md border border-border flex items-center justify-center bg-secondary hover:ring-2 hover:ring-primary transition-all"
                                        title="Bow"
                                    >
                                        <Target className="w-8 h-8 text-foreground" />
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Description</label>
                        <textarea
                            value={selectedItem.description || ''}
                            onChange={(e) => updateItem(activeScene.id, selectedItem.id, { description: e.target.value })}
                            placeholder="Add details about this item..."
                            className="w-full h-24 bg-secondary border border-border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                        />
                    </div>

                    <div className="pt-4 border-t border-border">
                        <button
                            onClick={() => removeItem(activeScene.id, selectedItem.id)}
                            className="w-full bg-destructive/10 text-destructive hover:bg-destructive/20 p-2 rounded-md flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                        >
                            <Trash2 className="w-4 h-4" /> Delete Item
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="w-80 h-full bg-card border-l border-border p-4 flex flex-col gap-6 overflow-y-auto">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Scene Settings
            </h2>

            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Time of Day
                    </label>
                    <select
                        value={activeScene.settings.time}
                        onChange={(e) => updateSceneSettings(activeScene.id, { time: e.target.value })}
                        className="w-full bg-secondary border border-border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="Dawn">Dawn</option>
                        <option value="Day">Day</option>
                        <option value="Dusk">Dusk</option>
                        <option value="Night">Night</option>
                        <option value="Midnight">Midnight</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Book className="w-4 h-4" /> Scene Lore
                    </label>
                    <textarea
                        value={activeScene.settings.lore}
                        onChange={(e) => updateSceneSettings(activeScene.id, { lore: e.target.value })}
                        placeholder="Describe the history and background of this scene..."
                        className="w-full h-32 bg-secondary border border-border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Scroll className="w-4 h-4" /> Rules & Physics
                    </label>
                    <textarea
                        value={activeScene.settings.rules}
                        onChange={(e) => updateSceneSettings(activeScene.id, { rules: e.target.value })}
                        placeholder="Define the laws of physics, magic system, or special rules..."
                        className="w-full h-32 bg-secondary border border-border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                </div>
            </div>
        </div>
    );
}
