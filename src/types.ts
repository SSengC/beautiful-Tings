export interface FurnitureItem {
  id: string;
  name: string;
  category: 'sofa' | 'table' | 'bed' | 'cabinet' | 'sink' | 'wardrobe' | 'other';
  price: number;
  dimensions: {
    width: number;
    depth: number;
    height: number;
  };
  description: string;
  imageUrl: string;
  position?: {
    x: number;
    y: number;
  };
}

export interface RoomAnalysis {
  roomType: string;
  estimatedDimensions?: {
    width: number;
    length: number;
  };
  suggestions: FurnitureItem[];
  layoutAdvice: string;
}
