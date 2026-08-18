import { useState, useEffect, useRef } from 'react';
import * as store from '../store';

export function useStoreSignal<T>(getter: () => T): T {
  const [value, setValue] = useState<T>(() => getter());
  const ref = useRef<{ getter: () => T; }>({ getter });

  useEffect(() => {
    const unsub = store.subscribe(() => {
      setValue(ref.current.getter());
    });
    return unsub;
  }, []);

  return value;
}
