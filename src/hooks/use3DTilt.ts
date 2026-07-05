import { useState, useRef, type MouseEvent } from 'react';

// custom hook: use3DTilt
// purpose: calculates mouse position relative to element to apply a 3D tilt transform on hover
export function use3DTilt(maxRotation = 6, scale = 1.02) {
  const [style, setStyle] = useState<React.CSSProperties>({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)',
    transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
  });
  const ref = useRef<any>(null);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    
    // Mouse coords relative to the element
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate middle of element
    const midX = rect.width / 2;
    const midY = rect.height / 2;

    // Calculate rotation: mouse on right -> rotates Y positive, mouse on left -> rotates Y negative
    // mouse on top -> rotates X positive, mouse on bottom -> rotates X negative
    const rotateX = ((midY - y) / midY) * maxRotation;
    const rotateY = ((x - midX) / midX) * maxRotation;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(${scale})`,
      transition: 'transform 0.1s cubic-bezier(0.25, 1, 0.5, 1)',
    });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)',
      transition: 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)',
    });
  };

  return {
    ref,
    style,
    onMouseMove: handleMouseMove,
    onMouseLeave: handleMouseLeave,
  };
}
