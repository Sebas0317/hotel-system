import { memo } from 'react';

/**
 * HotelTitle — Centralized boutique wordmark component.
 * Uses Gilda Display serif for consistent hospitality branding across all views.
 *
 * @param {Object} props
 * @param {'topbar' | 'login' | 'inline' | 'dark'} [props.variant='topbar']
 * @param {Function} [props.onClick]
 */
const HotelTitle = memo(function HotelTitle({ variant = 'topbar', onClick }) {
  if (variant === 'login') {
    return (
      <span className="font-primary text-3xl tracking-tight text-[#1C1F1D] block">
        El Bosque
      </span>
    );
  }
  if (variant === 'dark') {
    return (
      <span className="font-primary text-3xl tracking-tight text-[#F7F5F0] block">
        El Bosque
      </span>
    );
  }
  if (variant === 'inline') {
    return (
      <h2 className="font-primary text-xl tracking-tight text-[#1F3D2B]">
        El Bosque
      </h2>
    );
  }
  if (onClick) {
    return (
      <span
        className="font-primary text-xl tracking-tight text-[#1C1F1D] cursor-pointer hover:text-[#1F3D2B] transition-colors"
        onClick={onClick}
      >
        El Bosque
      </span>
    );
  }
  return (
    <span className="font-primary text-xl tracking-tight text-[#1C1F1D]">
      El Bosque
    </span>
  );
});

export default HotelTitle;
