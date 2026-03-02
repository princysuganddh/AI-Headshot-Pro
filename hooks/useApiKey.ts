import { useState, useEffect, useCallback } from 'react';

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedKey = localStorage.getItem('gemini_api_key');
      if (storedKey) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setApiKeyState(storedKey);
      }
    }
  }, []);

  const saveApiKey = useCallback((key: string) => {
    const trimmedKey = key.trim();
    setApiKeyState(trimmedKey);
    if (typeof window !== 'undefined') {
      if (trimmedKey) {
        localStorage.setItem('gemini_api_key', trimmedKey);
      } else {
        localStorage.removeItem('gemini_api_key');
      }
    }
  }, []);

  const clearApiKey = useCallback(() => {
    setApiKeyState('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gemini_api_key');
    }
  }, []);

  return {
    apiKey,
    setApiKey: setApiKeyState,
    saveApiKey,
    clearApiKey,
  };
}
