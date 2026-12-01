import {
  Car,
  Clapperboard,
  Ellipsis,
  GraduationCap,
  HeartPulse,
  Receipt,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  'shopping-bag': ShoppingBag,
  receipt: Receipt,
  'heart-pulse': HeartPulse,
  clapperboard: Clapperboard,
  'graduation-cap': GraduationCap,
  ellipsis: Ellipsis,
};

export const getCategoryIcon = (icon: string): LucideIcon => icons[icon] ?? Ellipsis;

// Presentation only: blends a category's base colour toward lavender so all
// categories read as a coordinated muted-pastel palette on dark surfaces.
export function softenColor(hex: string): string {
  const parse = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r, g, b] = parse(hex);
  const [lr, lg, lb] = parse('#d6b4cf');
  const mix = (c: number, l: number) => Math.round(c * 0.5 + l * 0.5);
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(mix(r, lr))}${toHex(mix(g, lg))}${toHex(mix(b, lb))}`;
}
