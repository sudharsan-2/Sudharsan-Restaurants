import { Plus, Minus } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MenuItem, useCartStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface MenuItemCardProps {
  item: MenuItem;
}

const MenuItemCard = ({ item }: MenuItemCardProps) => {
  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const cartItem = items.find((i) => i.menuItem.id === item.id);
  const quantity = cartItem?.quantity || 0;

  const isSoldOut = item.status === 'sold_out';
  const isUnavailable = item.status === 'unavailable';
  const isDisabled = isSoldOut || isUnavailable;

  const handleAddToCart = () => {
    if (isDisabled) return;
    addItem(item);
    toast.success(`${item.name} added to cart!`);
  };

  const handleUpdateQuantity = (newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, newQuantity);
    }
  };

  return (
    <Card
      variant="food"
      className={cn(
        'group relative',
        isDisabled && 'opacity-75 cursor-not-allowed hover:translate-y-0'
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden">
        <img
          src={item.image_url || '/placeholder.svg'}
          alt={item.name}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 group-hover:scale-110',
            isDisabled && 'grayscale'
          )}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {item.is_bestseller && (
            <Badge variant="bestseller">
              ⭐ Bestseller
            </Badge>
          )}
          {isSoldOut && (
            <Badge variant="soldout">
              Sold Out
            </Badge>
          )}
          {isUnavailable && (
            <Badge variant="unavailable">
              Not Available
            </Badge>
          )}
          {item.is_vegetarian && (
            <Badge variant="outline" className="bg-green-500/90 text-white border-0">
              🥬 Veg
            </Badge>
          )}
        </div>

        {/* Quick Add Button */}
        {!isDisabled && quantity === 0 && (
          <Button
            size="icon"
            variant="hero"
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            onClick={handleAddToCart}
          >
            <Plus className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-display font-semibold text-lg mb-1">{item.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {item.description || 'Delicious dish prepared fresh'}
        </p>

        <div className="flex items-center justify-between">
          <span className="font-bold text-lg text-primary">
            ₹{item.price}
          </span>

          {quantity > 0 ? (
            <div className="flex items-center gap-2 bg-primary/10 rounded-lg p-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-md"
                onClick={() => handleUpdateQuantity(quantity - 1)}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-8 text-center font-semibold">{quantity}</span>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-md"
                onClick={() => handleUpdateQuantity(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={isDisabled}
              onClick={handleAddToCart}
            >
              Add
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default MenuItemCard;
