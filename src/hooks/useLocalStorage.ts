import { useCallback, useEffect, useState } from 'react';

export type StorageValidator<T> = (value: unknown) => value is T;

export interface UseLocalStorageResult<T> {
  initialValue: T;
  save: (value: T) => void;
}

interface StoredSnapshot<T> {
  value: T;
  shouldRemove: boolean;
  key: string;
}

const getStorage = (): Storage | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const readStoredValue = <T>(
  key: string,
  fallback: T,
  isValid: StorageValidator<T>,
): StoredSnapshot<T> => {
  const storage = getStorage();

  if (!storage) {
    return { value: fallback, shouldRemove: false, key };
  }

  let storedValue: string | null;

  try {
    storedValue = storage.getItem(key);
  } catch {
    return { value: fallback, shouldRemove: false, key };
  }

  if (storedValue === null) {
    return { value: fallback, shouldRemove: false, key };
  }

  try {
    const parsedValue: unknown = JSON.parse(storedValue);

    if (isValid(parsedValue)) {
      return { value: parsedValue, shouldRemove: false, key };
    }
  } catch {
    // Invalid JSON will be removed from storage in an effect.
  }

  return { value: fallback, shouldRemove: true, key };
};

export const useLocalStorage = <T>(
  key: string,
  fallback: T,
  isValid: StorageValidator<T>,
): UseLocalStorageResult<T> => {
  const [snapshot] = useState(() => readStoredValue(key, fallback, isValid));

  useEffect(() => {
    if (!snapshot.shouldRemove) {
      return;
    }

    try {
      getStorage()?.removeItem(snapshot.key);
    } catch {
      // Storage may be unavailable.
    }
  }, [snapshot]);

  const save = useCallback(
    (value: T): void => {
      const storage = getStorage();

      if (!storage) {
        return;
      }

      try {
        const serializedValue = JSON.stringify(value);

        if (serializedValue === undefined) {
          return;
        }

        storage.setItem(key, serializedValue);
      } catch {
        // Keep the application usable if persistence fails.
      }
    },
    [key],
  );

  return {
    initialValue: snapshot.value,
    save,
  };
};
