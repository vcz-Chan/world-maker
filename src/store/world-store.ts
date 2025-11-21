import { create } from 'zustand';

export type ItemType = 'character' | 'item' | 'effect' | 'background';

export interface Position {
    x: number;
    y: number;
}

export interface WorldItem {
    id: string;
    type: ItemType;
    content: string; // URL for images, text for text items
    label: string;
    description: string;
    position: Position;
    scale: number;
    rotation: number;
    metadata?: Record<string, any>;
}

export interface WorldSettings {
    time: string;
    weather: string;
    lore: string;
    rules: string;
}

export interface Scene {
    id: string;
    background: string; // URL or color
    label: string;
    items: WorldItem[];
    settings: WorldSettings;
}

interface WorldState {
    scenes: Scene[];
    activeSceneId: string | null;
    selectedItemId: string | null;
    generatedPrompt: string;

    // Actions
    addScene: (background: string, label?: string) => void;
    setActiveScene: (id: string | null) => void;
    updateSceneSettings: (sceneId: string, settings: Partial<WorldSettings>) => void;

    addItemToScene: (sceneId: string, item: WorldItem) => void;
    updateItem: (sceneId: string, itemId: string, updates: Partial<WorldItem>) => void;
    removeItem: (sceneId: string, itemId: string) => void;
    setSelectedItem: (itemId: string | null) => void;

    setGeneratedPrompt: (prompt: string) => void;
}

export const useWorldStore = create<WorldState>((set) => ({
    scenes: [],
    activeSceneId: null,
    selectedItemId: null,
    generatedPrompt: '',

    addScene: (background, label) => set((state) => {
        const newScene: Scene = {
            id: `scene-${Date.now()}`,
            background,
            label: label || `Scene ${state.scenes.length + 1}`,
            items: [],
            settings: {
                time: 'Day',
                weather: 'Clear',
                lore: '',
                rules: '',
            },
        };
        return {
            scenes: [...state.scenes, newScene],
            activeSceneId: newScene.id // Auto-switch to new scene
        };
    }),

    setActiveScene: (id) => set({ activeSceneId: id, selectedItemId: null }),

    updateSceneSettings: (sceneId, updates) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? { ...scene, settings: { ...scene.settings, ...updates } }
                    : scene
            ),
        })),

    addItemToScene: (sceneId, item) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? { ...scene, items: [...scene.items, item] }
                    : scene
            ),
        })),

    updateItem: (sceneId, itemId, updates) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? {
                        ...scene,
                        items: scene.items.map((item) =>
                            item.id === itemId ? { ...item, ...updates } : item
                        ),
                    }
                    : scene
            ),
        })),

    removeItem: (sceneId, itemId) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? { ...scene, items: scene.items.filter((item) => item.id !== itemId) }
                    : scene
            ),
            selectedItemId: state.selectedItemId === itemId ? null : state.selectedItemId,
        })),

    setSelectedItem: (itemId) => set({ selectedItemId: itemId }),

    setGeneratedPrompt: (prompt) => set({ generatedPrompt: prompt }),
}));
