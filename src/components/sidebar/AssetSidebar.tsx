import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Users, Box, Image as ImageIcon, ArrowLeft, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWorldStore, WorldItem } from '@/store/world-store';

export type AssetType = 'character' | 'item' | 'effect' | 'background';

interface Asset {
    id: string;
    type: AssetType;
    label: string;
    icon: React.ReactNode;
    content: string; // Color or Image URL
}

const ASSETS: Asset[] = [
    { id: 'char-generic', type: 'character', label: 'Character', icon: <Users className="w-6 h-6" />, content: 'bg-blue-500' },
    { id: 'item-generic', type: 'item', label: 'Item', icon: <Box className="w-6 h-6" />, content: 'bg-amber-500' },
    { id: 'bg-1', type: 'background', label: 'Fantasy Forest', icon: <ImageIcon className="w-6 h-6" />, content: "url('/backgrounds/fantasy-forest.png')" },
    { id: 'bg-2', type: 'background', label: 'Sci-Fi City', icon: <ImageIcon className="w-6 h-6" />, content: "url('/backgrounds/scifi-city.png')" },
    { id: 'bg-3', type: 'background', label: 'Noir Office', icon: <ImageIcon className="w-6 h-6" />, content: "url('/backgrounds/noir-office.png')" },
    { id: 'bg-4', type: 'background', label: 'Mystic Mountains', icon: <ImageIcon className="w-6 h-6" />, content: "url('/backgrounds/mystic-mountains.png')" },
];

export function AssetSidebar() {
    const { activeSceneId, setActiveScene } = useWorldStore();

    return (
        <div className="w-64 h-full bg-card border-r border-border p-4 flex flex-col gap-4 overflow-y-auto">
            <div className="flex items-center gap-2 mb-2">
                {activeSceneId && (
                    <button
                        onClick={() => setActiveScene(null)}
                        className="p-1 hover:bg-secondary rounded-md transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                )}
                <h2 className="text-xl font-bold text-foreground">
                    {activeSceneId ? 'Elements' : 'Scenes'}
                </h2>
            </div>

            <div className="space-y-6">
                {!activeSceneId ? (
                    <>
                        <p className="text-xs text-muted-foreground">Select or drag a background to create a new scene.</p>
                        <AssetSection title="Backgrounds" type="background" assets={ASSETS.filter(a => a.type === 'background')} />
                    </>
                ) : (
                    <>
                        <p className="text-xs text-muted-foreground">Click elements to summon them.</p>
                        <AssetSection title="Characters" type="character" assets={ASSETS.filter(a => a.type === 'character')} />
                        <AssetSection title="Items" type="item" assets={ASSETS.filter(a => a.type === 'item')} />
                    </>
                )}
            </div>
        </div>
    );
}

function AssetSection({ title, type, assets }: { title: string, type: AssetType, assets: Asset[] }) {
    const { addScene, addItemToScene, activeSceneId } = useWorldStore();

    const handleAssetClick = (asset: Asset) => {
        if (type === 'background') {
            addScene(asset.content, asset.label);
        } else {
            if (!activeSceneId) {
                alert("Please select or create a scene first!");
                return;
            }

            // Spawn in the "Summoning Circle"
            // We need to calculate the center bottom position relative to the canvas.
            // Since we don't have exact canvas dimensions here, we'll use a safe estimate based on typical layout.
            // The canvas is to the right of the 256px sidebar.
            // Let's assume a window width and center it roughly.
            // Better: We can just put it at a fixed large Y and let the user scroll/find it, 
            // OR we can use a fixed position that matches the CSS "bottom-8 left-1/2" of the canvas.

            // If canvas is `flex - 1`, its width is `window.innerWidth - 256 - 320` (sidebar + settings).
            // Center of canvas x = (window.innerWidth - 256 - 320) / 2.
            // But coordinates are relative to the canvas container if we set `position: absolute` inside it.
            // Yes, DraggableItem uses absolute positioning within WorldCanvas.
            // So we need `x` to be half of the canvas width.

            // Since we can't easily get the canvas element width here without a ref context,
            // we'll use a dynamic calculation if possible, or a fixed fallback.
            // Let's try to get window width.

            const sidebarWidth = 256;
            const settingsWidth = 320;
            const canvasWidth = window.innerWidth - sidebarWidth - settingsWidth;
            const x = canvasWidth / 2 - 32; // Center - half item width
            const y = window.innerHeight - 150; // Bottom area

            const newItem: WorldItem = {
                id: `${asset.type} -${Date.now()} `,
                type: asset.type as any, // Cast to any or specific ItemType since we know it's not 'background' here
                label: asset.label,
                description: '',
                content: asset.content,
                position: { x, y },
                scale: 1,
                rotation: 0,
            };
            addItemToScene(activeSceneId, newItem);
        }
    };

    return (
        <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-2 uppercase tracking-wider">{title}</h3>
            <div className="grid grid-cols-2 gap-2">
                {assets.map(asset => (
                    <div
                        key={asset.id}
                        onClick={() => handleAssetClick(asset)}
                        className="flex flex-col items-center justify-center p-3 rounded-lg border border-border bg-secondary/50 hover:bg-secondary cursor-pointer transition-colors hover:ring-2 hover:ring-primary"
                    >
                        <div className="mb-2 text-foreground">
                            {asset.icon}
                        </div>
                        <span className="text-xs text-muted-foreground font-medium">{asset.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
