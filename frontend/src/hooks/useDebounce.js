import { useEffect, useState } from 'react';

// Returns the value only after typing has stopped, so a search does not run for every letter.
export function useDebounce(value, delay = 350) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
