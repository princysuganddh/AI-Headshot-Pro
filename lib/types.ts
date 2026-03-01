export interface ImageData {
  data: string;
  mimeType: string;
}

export interface HistoryItem {
  id: string;
  originalImage: ImageData;
  generatedImage: ImageData;
  styleId: string;
  timestamp: number;
  editStack: ImageData[];
  editIndex: number;
}

export interface BatchItem {
  id: string;
  file: File;
  status: 'pending' | 'processing' | 'success' | 'error';
  originalImage?: ImageData;
  generatedImage?: ImageData;
  error?: string;
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface GeminiContent {
  parts: GeminiPart[];
}
