import React, { useState } from 'react';

interface ResilientAvatarProps {
  src?: string;
  alt: string;
  name: string;
  className?: string;
  fallbackClassName?: string;
}

function getThaiInitials(name: string): string {
  const cleaned = name
    .replace(/^(ด\.ช\.|ด\.ญ\.|น\.ส\.|นาย|นาง|ครู)\s*/g, '')
    .trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
  }
  return cleaned.slice(0, 2) || 'นร';
}

export const ResilientAvatar: React.FC<ResilientAvatarProps> = ({
  src,
  alt,
  name,
  className = 'w-12 h-12 rounded-xl object-cover',
  fallbackClassName = 'w-12 h-12 rounded-xl bg-primary-container/80 text-primary font-bold text-sm flex items-center justify-center',
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className={fallbackClassName} aria-label={alt}>
        <span>{getThaiInitials(name)}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
