import { useState } from 'react';
import { Flower2, Leaf, Sprout, Wheat, Sun, Package } from 'lucide-react';
import { CATEGORY_FALLBACK_STYLE, CATEGORY_IMAGES } from '../data/catalog';
import { CategoryId } from '../types';

interface ProductVisualProps {
  category: CategoryId;
  name: string;
  imageUrl?: string;
  className?: string;
  aspectClass?: string;
}

export function ProductVisual({
  category,
  name,
  imageUrl,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: ProductVisualProps) {
  const resolvedSrc = imageUrl || CATEGORY_IMAGES[category];
  const [failed, setFailed] = useState(false);
  const style = CATEGORY_FALLBACK_STYLE[category] || CATEGORY_FALLBACK_STYLE.other;

  const renderIcon = () => {
    const iconClass = 'w-12 h-12 opacity-80';
    switch (category) {
      case 'rice_grains':
        return <Wheat className={iconClass} />;
      case 'pulses_cereals':
        return <Sprout className={iconClass} />;
      case 'flowers':
        return <Flower2 className={iconClass} />;
      case 'organic':
      case 'vegetables':
        return <Leaf className={iconClass} />;
      case 'fruits':
      case 'coconut_oilseeds':
        return <Sun className={iconClass} />;
      default:
        return <Package className={iconClass} />;
    }
  };

  if (resolvedSrc && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F5EE] ${aspectClass} ${className}`}>
        <img
          src={resolvedSrc}
          alt={name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col items-center justify-center p-6 text-center ${aspectClass} ${className}`}
      style={{ backgroundColor: style.bg, color: style.fg }}
      aria-label={name}
    >
      <div className="mb-2">{renderIcon()}</div>
      <span className="font-display text-lg font-medium leading-snug line-clamp-2 max-w-[20ch]">
        {name}
      </span>
      <span className="mt-1 text-xs opacity-75">{style.label}</span>
    </div>
  );
}
