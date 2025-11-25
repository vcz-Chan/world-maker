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
    linkedSceneId?: string; // For scene nodes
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
    position: Position; // Position on the World Map
    connections: string[]; // IDs of connected scenes
}

interface WorldState {
    scenes: Scene[];
    activeSceneId: string | null;
    selectedItemId: string | null;
    generatedPrompt: string;

    // Connection State
    connectingSourceId: string | null; // ID of the scene we are dragging a connection FROM

    // Actions
    addScene: (background: string, label?: string, switchImmediately?: boolean, position?: Position) => string;
    setActiveScene: (id: string | null) => void;
    updateSceneSettings: (sceneId: string, settings: Partial<WorldSettings>) => void;
    updateScenePosition: (sceneId: string, position: Position) => void;

    // Connection Actions
    setConnectingSourceId: (id: string | null) => void;
    connectScenes: (sourceId: string, targetId: string) => void;
    disconnectScenes: (sourceId: string, targetId: string) => void;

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
    connectingSourceId: null,

    addScene: (background, label, switchImmediately = true, position = { x: 100, y: 100 }) => {
        const newSceneId = `scene-${Date.now()}`;
        set((state) => {
            const newScene: Scene = {
                id: newSceneId,
                background,
                label: label || `Scene ${state.scenes.length + 1}`,
                items: [],
                settings: {
                    time: 'Day',
                    weather: 'Clear',
                    lore: '',
                    rules: '',
                },
                position,
                connections: [],
            };
            return {
                scenes: [...state.scenes, newScene],
                activeSceneId: switchImmediately ? newScene.id : state.activeSceneId
            };
        });
        return newSceneId;
    },

    setActiveScene: (id) => set({ activeSceneId: id, selectedItemId: null }),

    updateSceneSettings: (sceneId, updates) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? { ...scene, settings: { ...scene.settings, ...updates } }
                    : scene
            ),
        })),

    updateScenePosition: (sceneId, position) =>
        set((state) => ({
            scenes: state.scenes.map((scene) =>
                scene.id === sceneId
                    ? { ...scene, position }
                    : scene
            ),
        })),

    setConnectingSourceId: (id) => set({ connectingSourceId: id }),

    connectScenes: (sourceId, targetId) =>
        set((state) => ({
            scenes: state.scenes.map((scene) => {
                if (scene.id === sourceId && !scene.connections.includes(targetId)) {
                    return { ...scene, connections: [...scene.connections, targetId] };
                }
                // Optional: Bi-directional connection? For now let's keep it directional or just add to both if needed.
                // Let's make it directional for now, or maybe just visual link.
                // If we want undirected graph, we should add to both. 
                // Let's add to both for easier navigation.
                if (scene.id === targetId && !scene.connections.includes(sourceId)) {
                    return { ...scene, connections: [...scene.connections, sourceId] };
                }
                return scene;
            }),
        })),

    disconnectScenes: (sourceId, targetId) =>
        set((state) => ({
            scenes: state.scenes.map((scene) => {
                if (scene.id === sourceId || scene.id === targetId) {
                    return {
                        ...scene,
                        connections: scene.connections.filter(id => id !== sourceId && id !== targetId)
                    };
                }
                return scene;
            }),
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
