import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag } from "lucide-react";
import { useAddToWishlist, useAddToCart, Product, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/AuthContext";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export function ProductCard({ product }: { product: Product }) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add to wishlist", variant: "destructive" });
      }
    }
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart" });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add to cart", variant: "destructive" });
      }
    }
  });

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      setLocation("/login");
      return;
    }
    addToWishlist.mutate({ productId: product.id });
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      setLocation("/login");
      return;
    }
    addToCart.mutate({ productId: product.id, data: { quantity: 1 } });
  };

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="group overflow-hidden border-transparent shadow-sm hover:shadow-md transition-all duration-300 h-full flex flex-col cursor-pointer">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
          />
          {product.imageUrls && product.imageUrls.length > 0 && (
            <img
              src={product.imageUrls[0]}
              alt={`${product.name} alternate`}
              className="absolute inset-0 object-cover w-full h-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          <button
            onClick={handleWishlist}
            className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-white text-foreground hover:text-primary"
            data-testid={`btn-wishlist-${product.id}`}
          >
            <Heart className="w-5 h-5" />
          </button>
        </div>
        <CardContent className="p-4 flex flex-col flex-grow">
          <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">
            {product.categoryName}
          </div>
          <h3 className="font-serif text-lg font-medium leading-tight mb-2 line-clamp-2 flex-grow text-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center justify-between mt-auto pt-4">
            <div className="flex items-center gap-2">
              <span className="font-medium text-lg">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full bg-transparent border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
              onClick={handleAddToCart}
              data-testid={`btn-cart-${product.id}`}
            >
              <ShoppingBag className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
