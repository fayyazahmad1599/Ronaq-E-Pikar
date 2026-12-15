/**
 * Computes consistent display pricing (current price, compare-at original price, and % off)
 * for product cards and detail views so every product shows a clear discount.
 */
export const getProductPricing = (product) => {
  const currentPrice = Number(product?.price) || 0;
  if (currentPrice <= 0) {
    return { currentPrice: 0, originalPrice: 0, discountPercent: 0 };
  }

  if (product.originalPrice && product.originalPrice > currentPrice) {
    const discountPercent = Math.round(
      ((product.originalPrice - currentPrice) / product.originalPrice) * 100
    );
    return {
      currentPrice,
      originalPrice: Number(product.originalPrice),
      discountPercent,
    };
  }

  if (product.discount && product.discount > 0 && product.discount < 90) {
    const originalPrice =
      Math.ceil(currentPrice / (1 - product.discount / 100) / 50) * 50;
    return {
      currentPrice,
      originalPrice,
      discountPercent: Math.round(((originalPrice - currentPrice) / originalPrice) * 100),
    };
  }

  // Fallback compare-at price (~20% OFF) rounded cleanly to Rs. 50
  const fallbackOriginal = Math.ceil((currentPrice * 1.25) / 50) * 50;
  const discountPercent = Math.round(
    ((fallbackOriginal - currentPrice) / fallbackOriginal) * 100
  );

  return {
    currentPrice,
    originalPrice: fallbackOriginal,
    discountPercent,
  };
};
