import { create } from 'zustand';

interface UiState {
  isApiKeyModalOpen: boolean;
  setIsApiKeyModalOpen: (isOpen: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isApiKeyModalOpen: false,
  setIsApiKeyModalOpen: (isOpen) => set({ isApiKeyModalOpen: isOpen }),
}));

