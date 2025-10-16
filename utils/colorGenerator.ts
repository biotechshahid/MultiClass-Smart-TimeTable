
// Generates a deterministic pastel color from a string.
export const generatePastelColor = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const h = hash % 360;
  // Using fixed saturation and lightness for pastel colors
  const s = 75; 
  const l = 85; 

  return `hsl(${h}, ${s}%, ${l}%)`;
};
