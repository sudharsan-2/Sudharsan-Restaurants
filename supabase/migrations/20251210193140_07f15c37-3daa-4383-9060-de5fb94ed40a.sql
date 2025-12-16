-- Create menu_items table for restaurant menu management
CREATE TABLE public.menu_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT,
  is_vegetarian BOOLEAN NOT NULL DEFAULT false,
  is_bestseller BOOLEAN NOT NULL DEFAULT false,
  spice_level INTEGER DEFAULT 1 CHECK (spice_level >= 1 AND spice_level <= 5),
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'unavailable')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Everyone can view available menu items
CREATE POLICY "Anyone can view menu items"
ON public.menu_items
FOR SELECT
USING (true);

-- Admins can insert menu items
CREATE POLICY "Admins can insert menu items"
ON public.menu_items
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Admins can update menu items
CREATE POLICY "Admins can update menu items"
ON public.menu_items
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

-- Admins can delete menu items
CREATE POLICY "Admins can delete menu items"
ON public.menu_items
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Trigger for updated_at
CREATE TRIGGER update_menu_items_updated_at
BEFORE UPDATE ON public.menu_items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.menu_items;

-- Insert initial menu items
INSERT INTO public.menu_items (name, description, price, category, is_vegetarian, is_bestseller, spice_level, image_url) VALUES
('Chicken Biryani', 'Fragrant basmati rice layered with tender chicken, aromatic spices, and saffron.', 180, 'Biryani', false, true, 3, '/src/assets/chicken-biryani.jpg'),
('Mutton Biryani', 'Rich and flavorful biryani with succulent mutton pieces and traditional spices.', 220, 'Biryani', false, true, 3, '/src/assets/mutton-biryani.jpg'),
('Masala Dosa', 'Crispy rice crepe filled with spiced potato masala, served with chutneys.', 80, 'South Indian', true, true, 2, '/src/assets/masala-dosa.jpg'),
('Chicken 65', 'Spicy deep-fried chicken with curry leaves and aromatic spices.', 150, 'Starters', false, false, 4, '/src/assets/chicken-65.jpg'),
('Filter Coffee', 'Traditional South Indian filter coffee with fresh milk.', 30, 'Beverages', true, false, 1, '/src/assets/filter-coffee.jpg');