import { useState, useEffect, useCallback } from 'react';

/**
 * Citește o valoare din localStorage o singură dată.
 * Întoarce { value, error } în loc să arunce excepții, ca hook-ul să poată afișa eroarea.
 */
function readStoredValue(key, initialValue) {
  const fallback = typeof initialValue === 'function' ? initialValue() : initialValue;

  try {
    const item = window.localStorage.getItem(key);
    if (item === null) {
      return { value: fallback, error: null };
    }
    return { value: JSON.parse(item), error: null };
  } catch (error) {
    // Eroare tratată (JSON corupt): o notăm ca avertisment și revenim la valoarea implicită.
    console.warn(`Failed to read localStorage key "${key}":`, error);
    return {
      value: fallback,
      error: 'Saved browser data was corrupted and has been reset to defaults.',
    };
  }
}

/**
 * Custom hook care sincronizează o stare React cu localStorage,
 * cu gestionare sigură a erorilor de parsare/scriere.
 *
 * Se folosește exact ca useState:
 *   const [value, setValue, { storageError, clearError }] = useLocalStorage('cheie', 'implicit');
 */
export function useLocalStorage(key, initialValue) {
  // Lazy initial state: localStorage se citește doar la prima randare.
  const [initial] = useState(() => readStoredValue(key, initialValue));
  const [storedValue, setStoredValue] = useState(initial.value);
  const [storageError, setStorageError] = useState(initial.error);

  // Salvarea în localStorage = sincronizare cu un sistem extern, deci locul ei e într-un efect.
  // Starea se schimbă doar dacă scrierea eșuează (spațiu plin sau stocare dezactivată).
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Failed to write localStorage key "${key}":`, error);
      // oxlint-disable-next-line react/set-state-in-effect
      setStorageError('Could not save changes to browser storage.');
    }
  }, [key, storedValue]);

  const clearError = useCallback(() => {
    setStorageError(null);
  }, []);

  return [storedValue, setStoredValue, { storageError, clearError }];
}
