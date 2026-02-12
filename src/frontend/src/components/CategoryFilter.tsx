import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const categoryIcons: Record<string, string> = {
  'All': '🛒',
  'Produce': '🥬',
  'Dairy': '🥛',
  'Bakery': '🍞',
  'Pantry': '🥫',
  'Snacks': '🍿',
  'Beverages': '🥤',
  'Frozen': '🧊',
};

export default function CategoryFilter({ categories, selectedCategory, onSelectCategory }: CategoryFilterProps) {
  return (
    <ScrollArea className="w-full whitespace-nowrap">
      <div className="flex gap-2 pb-4">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            onClick={() => onSelectCategory(category)}
            className="flex-shrink-0"
          >
            <span className="mr-2">{categoryIcons[category] || '📦'}</span>
            {category}
          </Button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}

