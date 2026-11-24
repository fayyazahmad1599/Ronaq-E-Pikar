import React from 'react';

/**
 * RpLogo - Interlocked/Ligature "RP" monogram component
 * Reproduces the connected R and P luxury fashion monogram.
 */
const RpLogo = ({ size = 28, color = 'gold', className = '', style = {} }) => {
  const src =
    color === 'navy'
      ? '/images/rp-monogram-navy.png'
      : color === 'white'
      ? '/images/rp-monogram-white.png'
      : '/images/rp-monogram-gold.png';

  return (
    <img
      src={src}
      alt="RP"
      className={`rp-logo-img ${className}`}
      style={{
        height: size,
        width: 'auto',
        display: 'block',
        objectFit: 'contain',
        ...style,
      }}
    />
  );
};

export default RpLogo;
