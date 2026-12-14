import {
  ChartNoAxesCombined, Code2, Coffee, ExternalLink, LifeBuoy, ListChecks,
  MapPin, MessageSquareOff, MessageSquareText, NotebookPen, Plug, Receipt, ScanLine,
  Scissors, Settings2, Shirt, ShoppingBag, SlidersHorizontal, Smartphone,
  Star, Store, TrendingUp, UserRoundCheck, Utensils, Wrench,
} from "lucide-react";

const icons = {
  ChartNoAxesCombined, Code2, Coffee, ExternalLink, LifeBuoy, ListChecks,
  MapPin, MessageSquareOff, MessageSquareText, NotebookPen, Plug, Receipt, ScanLine,
  Scissors, Settings2, Shirt, ShoppingBag, SlidersHorizontal, Smartphone,
  Star, Store, TrendingUp, UserRoundCheck, Utensils, Wrench,
};

export function MarketingIcon({ name, size = 22 }: { name: keyof typeof icons; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
