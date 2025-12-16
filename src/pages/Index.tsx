import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Utensils } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import MenuItemCard from '@/components/menu/MenuItemCard';
import { supabase } from '@/integrations/supabase/client';
// Using static path for hero image
const heroBiryani = '/src/assets/hero-biryani.jpg';

const Index = () => {
  const { data: bestsellers = [], isLoading } = useQuery({
    queryKey: ['bestsellers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('is_bestseller', true)
        .eq('status', 'available')
        .limit(3);
      if (error) throw error;
      return data;
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0">
            <img
              src={heroBiryani}
              alt="Delicious biryani"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-transparent" />
          </div>

          {/* Content */}
          <div className="container relative py-20 md:py-32">
            <div className="max-w-xl">
              <Badge variant="warning" className="mb-4">
                🍛 Takeout Only
              </Badge>
              <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
                Authentic Tamil Nadu
                <span className="block text-secondary">Flavors</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                Experience the rich heritage of South Indian cuisine. Our chefs
                craft each dish with traditional recipes and the freshest
                ingredients.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/menu">
                  <Button variant="hero" size="xl">
                    Order Now
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/menu">
                  <Button
                    variant="outline"
                    size="xl"
                    className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    View Menu
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
        </section>

        {/* Features */}
        <section className="py-16 bg-muted/30 pattern-kolam">
          <div className="container">
            <div className="grid gap-6 md:grid-cols-3">
              <Card variant="glass" className="p-6 text-center">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Utensils className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  Authentic Recipes
                </h3>
                <p className="text-sm text-muted-foreground">
                  Traditional Tamil Nadu recipes passed down through generations
                </p>
              </Card>

              <Card variant="glass" className="p-6 text-center">
                <div className="w-14 h-14 bg-secondary/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  Quick Pickup
                </h3>
                <p className="text-sm text-muted-foreground">
                  Fresh and hot meals ready for takeout in 20-30 minutes
                </p>
              </Card>

              <Card variant="glass" className="p-6 text-center">
                <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="h-7 w-7 text-accent" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  Easy Location
                </h3>
                <p className="text-sm text-muted-foreground">
                  Conveniently located with ample parking for quick pickup
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Bestsellers */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <Badge variant="bestseller" className="mb-4">
                ⭐ Customer Favorites
              </Badge>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
                Our Bestsellers
              </h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                The most loved dishes by our customers. Tried, tested, and
                absolutely delicious.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-8 w-1/2" />
                  </div>
                ))
              ) : (
                bestsellers.map((item, index) => (
                  <div
                    key={item.id}
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <MenuItemCard item={item} />
                  </div>
                ))
              )}
            </div>

            <div className="text-center mt-10">
              <Link to="/menu">
                <Button variant="outline" size="lg">
                  View Full Menu
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary">
          <div className="container text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Order?
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
              Place your order now and pick up your fresh, hot meal in just
              20-30 minutes.
            </p>
            <Link to="/menu">
              <Button variant="gold" size="xl">
                Order Now
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
