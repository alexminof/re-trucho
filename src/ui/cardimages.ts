import type { Card } from '../core/cards';

// Mapa de palos del dominio a los nombres de archivo de las cartas PNG.
const SUIT_FILE: Record<Card['suit'], string> = {
  espadas: 'espada',
  bastos: 'basto',
  oros: 'oro',
  copas: 'copa',
};

// Vite resuelve cada PNG a una URL; con vite-plugin-singlefile y el límite de
// assets alto, terminan embebidas como data URL dentro del archivo único.
const modules = import.meta.glob('../assets/cards/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export function cardImage(card: Card): string {
  const key = `../assets/cards/${card.rank}-${SUIT_FILE[card.suit]}.png`;
  const url = modules[key];
  if (!url) throw new Error(`Falta la imagen de la carta: ${key}`);
  return url;
}
