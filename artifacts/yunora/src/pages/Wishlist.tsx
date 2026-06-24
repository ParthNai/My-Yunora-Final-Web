import { Link } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { useGetWishlist, useRemoveFromWishlist, useAddToCart, getGetWishlistQueryKey, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Heart, Trash2, ShoppingBag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";

export default function Wishlist() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: wishlist, isLoading } = useGetWishlist({
    query: { enabled: !!user, queryKey: getGetWishlistQueryKey() }
  });

  const removeFromWishlist = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Removed from wishlist" });
      }
    }
  });

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Added to cart" });
      }
    }
  });

  if (!user) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-background">
        <Heart className="w-16 h-16 text-muted-foreground mb-6" />
        <h1 className="font-serif text-3xl mb-4">Your Wishlist</h1>
        <p className="text-muted-foreground mb-8">Please log in to view your saved items.</p>
        <Button asChild size="lg">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <div className="min-h-screen pt-32 bg-background container mx-auto px-4">Loading wishlist...</div>;
  }

  if (!wishlist || wishlist.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-background">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
          <Heart className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl mb-4">Your wishlist is empty</h1>
        <p className="text-muted-foreground mb-8">Save items you love to build your perfect space.</p>
        <Button asChild size="lg" className="rounded-none px-8">
          <Link href="/shop">Explore Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full bg-background min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center gap-3 mb-10">
          <Heart className="w-8 h-8 text-primary" />
          <h1 className="font-serif text-4xl">Your Wishlist</h1>
          <span className="text-muted-foreground ml-2">({wishlist.length} items)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {wishlist.map((item) => (
            <Card key={item.id} className="group overflow-hidden border-transparent shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
              <Link href={`/product/${item.productId}`} className="relative aspect-[4/5] overflow-hidden bg-muted block">
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                />
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    removeFromWishlist.mutate({ productId: item.productId });
                  }}
                  className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-destructive hover:text-white text-destructive"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Link>
              <CardContent className="p-4 flex flex-col flex-grow">
                <div className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">
                  {item.product.categoryName}
                </div>
                <Link href={`/product/${item.productId}`}>
                  <h3 className="font-serif text-lg font-medium leading-tight mb-2 line-clamp-2 hover:text-primary transition-colors">
                    {item.product.name}
                  </h3>
                </Link>
                <div className="flex items-center justify-between mt-auto pt-4">
                  <span className="font-medium text-lg">${item.product.price.toFixed(2)}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors gap-2"
                    onClick={() => addToCart.mutate({ productId: item.productId, data: { quantity: 1 } })}
                    disabled={!item.product.inStock}
                  >
                    <ShoppingBag className="w-4 h-4" /> {item.product.inStock ? 'Add' : 'Out'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
