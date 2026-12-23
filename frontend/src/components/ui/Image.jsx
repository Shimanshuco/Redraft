import { useState } from 'react';
import { ImageOff } from 'lucide-react';

// Use this for every picture. It asks for an alt text and shows a placeholder when the file
// cannot be loaded. For a picture that is only decoration, pass alt="".
export function Image({ src, alt, className = '', ...props }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span role={alt ? 'img' : undefined} aria-label={alt || undefined} className={`inline-flex items-center justify-center bg-desk text-muted ${className}`}>
        <ImageOff size={20} aria-hidden="true" />
      </span>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
