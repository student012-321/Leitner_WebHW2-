import { useEffect, useRef, useState } from 'react';

// زمان از روی ساعت واقعی حساب می‌شود، پس با تغییر تب هم درست می‌ماند
export function useCountdown(active: boolean, resetKey: string, seconds: number, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const onEndRef = useRef(onEnd);
  useEffect(() => { onEndRef.current = onEnd; });

  useEffect(() => {
    if (!active) return;
    const deadline = Date.now() + seconds * 1000;
    setLeft(seconds);
    const id = setInterval(() => {
      const remaining = Math.ceil((deadline - Date.now()) / 1000);
      setLeft(Math.max(remaining, 0));
      if (remaining <= 0) { clearInterval(id); onEndRef.current(); }
    }, 250);
    return () => clearInterval(id);
  }, [active, resetKey, seconds]);

  return left;
}
