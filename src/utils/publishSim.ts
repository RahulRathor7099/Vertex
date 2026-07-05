// Simulated published state helper using localStorage for persistence

export const getPublishedState = (productId: number): boolean => {
  const overrides = localStorage.getItem('vertex_published_overrides');
  const overridesMap = overrides ? JSON.parse(overrides) : {};
  
  if (overridesMap[productId] !== undefined) {
    return overridesMap[productId];
  }
  
  // Base deterministic rule: 3 out of 4 products are published by default
  return productId % 4 !== 0;
};

export const setPublishedState = (productId: number, published: boolean): void => {
  const overrides = localStorage.getItem('vertex_published_overrides');
  const overridesMap = overrides ? JSON.parse(overrides) : {};
  
  overridesMap[productId] = published;
  localStorage.setItem('vertex_published_overrides', JSON.stringify(overridesMap));
  
  // Dispatch custom event to notify listeners of simulation state updates
  window.dispatchEvent(new CustomEvent('vertex_publish_state_changed', {
    detail: { productId, published }
  }));
};
