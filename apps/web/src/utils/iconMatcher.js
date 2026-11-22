export const getCustomIcon = (name, defaultIcon = null) => {
  if (!name || typeof name !== 'string') return defaultIcon;
  
  const lowerName = name.toLowerCase();
  
  // Exact matches requested
  if (lowerName.includes('سنة اولى') || lowerName.includes('السنة الأولى') || lowerName.includes('year 1')) return '🪺';
  if (lowerName.includes('سنة ثانية') || lowerName.includes('السنة الثانية') || lowerName.includes('year 2')) return '🥚';
  if (lowerName.includes('سنة ثالثة') || lowerName.includes('السنة الثالثة') || lowerName.includes('year 3')) return '🐣';
  if (lowerName.includes('سنة رابعة') || lowerName.includes('السنة الرابعة') || lowerName.includes('year 4')) return '🦆';
  if (lowerName.includes('سنة خامسة') || lowerName.includes('السنة الخامسة') || lowerName.includes('year 5')) return '🍗';
  if (lowerName.includes('متطلبات') || lowerName.includes('المتطلبات') || lowerName.includes('requirements') || lowerName.includes('year 6') || lowerName.includes('السنة السادسة')) return '🥲';

  return defaultIcon;
};