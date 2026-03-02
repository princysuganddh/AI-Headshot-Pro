export interface ImageState {
  url: string;
  file: File | Blob;
  mimeType: string;
}

export interface HistoryItem {
  id: string;
  originalImage: ImageState;
  generatedImage: ImageState;
  styleId: string;
  timestamp: number;
  editStack: ImageState[];
  editIndex: number;
}

export interface BatchItem {
  id: string;
  file: File;
  status: 'pending' | 'processing' | 'success' | 'error';
  originalImage?: ImageState;
  generatedImage?: ImageState;
  error?: string;
  retryCount?: number;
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
