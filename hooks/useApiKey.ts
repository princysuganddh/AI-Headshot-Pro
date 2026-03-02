import { useState, useEffect, useCallback } from 'react';

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState('');
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    fetch('/api/auth/key')
      .then(res => res.json())
      .then(data => {
        setHasKey(data.hasKey);
      })
      .catch(console.error);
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
