import { useEffect, useState } from 'react'
import { readJSON, writeJSON } from '../services/storage.js'

/**
 * Works like useState, but the value is kept in localStorage between visits.
 *   const [mode, setMode, error] = useLocalStorage('theme', 'light')
 * `error` is a message when the value could not be read or saved, otherwise null.
 */
export function useLocalStorage(key, initialValue) {
  // Lazy initial state: localStorage is read only on the first render.
  const [stored] = useState(() => readJSON(key, initialValue))
  const [value, setValue] = useState(stored.value)
  const [error, setError] = useState(stored.error)

  // Saving is "synchronising with an external system", which is what effects are for.
  // State is only set when localStorage reports a failure.
  useEffect(() => {
    const saveError = writeJSON(key, value)
    // oxlint-disable-next-line react/set-state-in-effect
    if (saveError) setError(saveError)
  }, [key, value])

  return [value, setValue, error]
}
