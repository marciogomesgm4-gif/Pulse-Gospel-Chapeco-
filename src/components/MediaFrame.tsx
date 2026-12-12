import React, { useState } from 'react';
import { Radio } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#102744] via-[#0D1E38] to-[#08152B] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <div className="w-11 h-11 rounded-full bg-[#27D5F5]/10 border border-[#27D5F5]/25 flex items-center justify-center mb-3">
          <Radio className="w-5 h-5 text-[#E6BD62]" />
        </div>
        {title && (
          <p className="font-display text-sm font-semibold text-white/90 line-clamp-2 max-w-[22ch]">
            {title}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#102744] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
