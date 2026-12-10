import { useCallback, useEffect, useState } from "react";

import { readList, writeList } from "@/lib/colouring/storage";

/** A list kept in this browser's storage. `loaded` turns true after the first read. */
export function useStoredList<T>(key: string) {
  const [items, setItems] = useState<T[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(readList<T>(key));
    setLoaded(true);
  }, [key]);

  const save = useCallback(
    (next: T[]) => {
      const ok = writeList(key, next);
      if (ok) setItems(next);
      return ok;
    },
    [key],
  );

  return { items, loaded, save };
}
