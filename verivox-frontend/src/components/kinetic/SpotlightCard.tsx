'use client';

import React, { useState } from 'react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  highlighted?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  highlighted = false,
}) => {
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100,
      y: ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden rounded-2xl ${
        highlighted
          ? 'bg-gradient-to-b from-[#17090a] to-[var(--vvx-surface)] border border-[var(--vvx-coral)]/50'
          : 'vvx-bento-card'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${coords.x}% ${coords.y}%, rgba(255, 100, 101, 0.12), transparent 65%)`,
          transition: 'opacity 220ms ease-out',
        }}
        className="pointer-events-none absolute inset-0"
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};
