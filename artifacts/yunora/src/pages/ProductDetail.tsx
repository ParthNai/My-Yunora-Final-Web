import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProduct, useListProducts, useAddToCart, useAddToWishlist, getGetCartQueryKey, getGetWishlistQueryKey, getGetProductQueryKey, getListProductsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Minus, Plus, Heart, ShoppingBag, ArrowLeft, Truck, ShieldCheck, Clock } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const productId = parseInt(id || "0", 10);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const { data: product, isLoading, error } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) }
  });

  const { data: relatedData } = useListProducts(
    { category: product?.categoryName?.toLowerCase() || null, limit: 4 },
    { query: { enabled: !!product?.categoryName, queryKey: getListProductsQueryKey({ category: product?.categoryName?.toLowerCase() || null, limit: 4 }) } }
  );
  
  const relatedProducts = relatedData?.items.filter(p => p.id !== productId).slice(0, 4) || [];

  const addToCart = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${quantity}x ${product?.name} added to your cart.` });
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add to cart", variant: "destructive" });
      }
    }
  });

  const addToWishlist = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Saved to wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      },
      onError: () => {
        toast({ title: "Failed to add to wishlist", variant: "destructive" });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 pt-32 pb-24 min-h-screen">
        <div className="grid md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square w-full rounded-none" />
          <div className="space-y-6">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <div className="flex gap-4">
              <Skeleton className="h-12 w-32" />
              <Skeleton className="h-12 flex-1" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 pt-48 pb-24 text-center min-h-screen flex flex-col items-center">
        <h2 className="font-serif text-3xl mb-4">Product Not Found</h2>
        <p className="text-muted-foreground mb-8">The product you are looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/shop">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  const allImages = [product.imageUrl, ...(product.imageUrls || [])];

  const handleAddToCart = () => {
    if (!user) {
      toast({ title: "Please login", description: "You must be logged in to add items to cart." });
      return;
    }
    addToCart.mutate({ productId: product.id, data: { quantity } });
  };

  const handleWishlist = () => {
    if (!user) {
      toast({ title: "Please login", description: "You must be logged in to save items." });
      return;
    }
    addToWishlist.mutate({ productId: product.id });
  };

  return (
    <div className="w-full bg-background min-h-screen pt-24 pb-24">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/shop" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </Link>
          <span>/</span>
          <Link href={`/shop?category=${product.categoryName?.toLowerCase()}`} className="hover:text-primary capitalize">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-foreground truncate">{product.name}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid md:grid-cols-2 gap-12 lg:gap-16 mb-24">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-muted overflow-hidden relative rounded-sm">
              <img 
                src={allImages[activeImage]} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
            </div>
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {allImages.map((img, idx) => (
                  <button 
                    key={idx} 
                    className={`aspect-square overflow-hidden rounded-sm border-2 transition-all ${
                      idx === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                    onClick={() => setActiveImage(idx)}
                  >
                    <img src={img} alt={`${product.name} ${idx+1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-2 uppercase text-xs tracking-[0.2em] text-muted-foreground">
              {product.categoryName} {product.sku && `• SKU: ${product.sku}`}
            </div>
            
            <h1 className="font-serif text-3xl md:text-5xl mb-4 leading-tight">{product.name}</h1>
            
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl md:text-3xl font-medium">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <div className="prose prose-sm md:prose-base text-muted-foreground mb-8">
              <p>{product.description || "No description available."}</p>
            </div>

            {(product.material || product.dimensions) && (
              <div className="grid grid-cols-2 gap-4 mb-8 p-4 bg-white rounded-sm border border-border">
                {product.material && (
                  <div>
                    <div className="text-xs uppercase text-muted-foreground mb-1">Material</div>
                    <div className="text-sm font-medium">{product.material}</div>
                  </div>
                )}
                {product.dimensions && (
                  <div>
                    <div className="text-xs uppercase text-muted-foreground mb-1">Dimensions</div>
                    <div className="text-sm font-medium">{product.dimensions}</div>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-end gap-4 mb-8 pb-8 border-b border-border">
              <div className="space-y-2">
                <label className="text-xs uppercase text-muted-foreground font-medium">Quantity</label>
                <div className="flex items-center border border-border rounded-sm h-12 w-32">
                  <button 
                    className="px-3 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="flex-1 text-center font-medium">{quantity}</span>
                  <button 
                    className="px-3 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <Button 
                className="flex-1 h-12 text-base rounded-sm gap-2" 
                onClick={handleAddToCart}
                disabled={!product.inStock || addToCart.isPending}
              >
                <ShoppingBag className="w-5 h-5" /> 
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
              
              <Button 
                variant="outline" 
                size="icon" 
                className="h-12 w-12 rounded-sm border-border hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                onClick={handleWishlist}
                disabled={addToWishlist.isPending}
              >
                <Heart className="w-5 h-5" />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-primary" />
                <span>Free shipping on orders over $500</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <span>10-year structural warranty</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary" />
                <span>30-day return policy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="pt-16 border-t border-border">
            <h2 className="font-serif text-3xl mb-8">You may also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {relatedProducts.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
