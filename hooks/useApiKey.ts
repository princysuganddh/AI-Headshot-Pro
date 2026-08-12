import { useState, useEffect, useCallback } from 'react';

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState('');
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      const isValid = (k: any) => typeof k === 'string' && k.trim().length > 0;
      
      // Auto-use Free Tier if in AI Studio
      if (typeof window !== 'undefined' && (window as any).aistudio) {
        // Try standard environment variables
        if (isValid(process.env.NEXT_PUBLIC_GEMINI_API_KEY) || isValid((process.env as any).GEMINI_API_KEY)) {
          setHasKey(true);
          return;
        }
        
        // Try AI Studio platform key
        // @ts-ignore
        const hasPlatformKey = await window.aistudio.hasSelectedApiKey();
        if (hasPlatformKey) {
          setHasKey(true);
          return;
        }
      }

      fetch('/api/auth/key')
        .then(res => res.json())
        .then(data => {
          setHasKey(data.hasKey);
        })
        .catch(console.error);
    };

    checkKey();
  }, []);

  const saveApiKey = useCallback(async (key: string) => {
    const trimmedKey = key.trim();
    setApiKeyState(trimmedKey);
    
    try {
      await fetch('/api/auth/key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: trimmedKey })
      });
      setHasKey(!!trimmedKey);
    } catch (error) {
      console.error('Failed to save API key', error);
    }
  }, []);

  const clearApiKey = useCallback(async () => {
    setApiKeyState('');
    try {
      await fetch('/api/auth/key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: '' })
      });
      setHasKey(false);
    } catch (error) {
      console.error('Failed to clear API key', error);
    }
  }, []);

  return {
    apiKey,
    hasKey,
    setApiKey: setApiKeyState,
    saveApiKey,
    clearApiKey,
  };
}

