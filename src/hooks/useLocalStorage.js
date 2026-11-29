import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook care sincronizează o stare React cu localStorage,
 * cu gestionare sigură a erorilor de parsare/scriere.
 */
export function useLocalStorage(key, initialValue) {
  const [storageError, setStorageError] = useState(null);

  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return typeof initialValue === 'function' ? initialValue() : initialValue;
      }
      return JSON.parse(item);
    } catch (error) {
      console.error(`Failed to read localStorage key "${key}":`, error);
      setStorageError('Saved browser data was corrupted and has been reset to defaults.');
      return typeof initialValue === 'function' ? initialValue() : initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Failed to write localStorage key "${key}":`, error);
      setStorageError('Could not save changes to browser storage.');
    }
  }, [key, storedValue]);

  const clearError = useCallback(() => {
    setStorageError(null);
  }, []);

  return [storedValue, setStoredValue, { storageError, clearError }];
}