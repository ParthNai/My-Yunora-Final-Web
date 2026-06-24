import { Link } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { useGetCart, useUpdateCartItem, useRemoveFromCart, useClearCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Cart() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({
    query: { enabled: !!user, queryKey: getGetCartQueryKey() }
  });

  const updateItem = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const removeItem = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Item removed" });
      }
    }
  });

  const clearCart = useClearCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  if (!user) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-background">
        <ShoppingBag className="w-16 h-16 text-muted-foreground mb-6" />
        <h1 className="font-serif text-3xl mb-4">Your Cart</h1>
        <p className="text-muted-foreground mb-8">Please log in to view your cart.</p>
        <Button asChild size="lg">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <div className="min-h-screen pt-32 bg-background container mx-auto px-4">Loading cart...</div>;
  }

  const items = cart?.items || [];
  const subtotal = cart?.total || 0;
  const shipping = subtotal > 500 ? 0 : 49;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  if (items.length === 0) {
    return (
      <div className="min-h-screen pt-32 pb-24 flex flex-col items-center justify-center bg-background">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl mb-4">Your cart is empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Button asChild size="lg" className="rounded-none px-8">
          <Link href="/shop">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full bg-background min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="font-serif text-4xl mb-10">Shopping Cart</h1>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-sm border border-border shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/30 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>
              
              <div className="divide-y divide-border">
                {items.map((item) => (
                  <div key={item.id} className="p-4 md:p-6 flex flex-col md:grid md:grid-cols-12 gap-4 items-center">
                    <div className="col-span-6 flex gap-4 w-full">
                      <div className="w-20 h-24 bg-muted flex-shrink-0">
                        <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col justify-center">
                        <Link href={`/product/${item.productId}`} className="font-medium hover:text-primary transition-colors line-clamp-2">
                          {item.product.name}
                        </Link>
                        <span className="text-xs text-muted-foreground mt-1 uppercase">{item.product.categoryName}</span>
                        <div className="md:hidden mt-2 font-medium">${item.product.price.toFixed(2)}</div>
                      </div>
                    </div>
                    
                    <div className="hidden md:block col-span-2 text-center font-medium text-muted-foreground">
                      ${item.product.price.toFixed(2)}
                    </div>
                    
                    <div className="col-span-2 flex items-center justify-between md:justify-center w-full md:w-auto mt-4 md:mt-0">
                      <div className="md:hidden text-sm font-medium text-muted-foreground">Qty:</div>
                      <div className="flex items-center border border-border rounded-sm h-10 w-24">
                        <button 
                          className="px-2 text-muted-foreground hover:text-foreground disabled:opacity-50"
                          onClick={() => updateItem.mutate({ productId: item.productId, data: { quantity: item.quantity - 1 }})}
                          disabled={item.quantity <= 1 || updateItem.isPending}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="flex-1 text-center text-sm font-medium">{item.quantity}</span>
                        <button 
                          className="px-2 text-muted-foreground hover:text-foreground"
                          onClick={() => updateItem.mutate({ productId: item.productId, data: { quantity: item.quantity + 1 }})}
                          disabled={updateItem.isPending}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="col-span-2 flex items-center justify-between md:justify-end w-full mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-border">
                      <div className="font-medium md:text-right">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </div>
                      <button 
                        onClick={() => removeItem.mutate({ productId: item.productId })}
                        className="p-2 text-muted-foreground hover:text-destructive transition-colors ml-4"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 border-t border-border bg-muted/10 flex justify-between">
                <Button variant="ghost" asChild className="text-muted-foreground hover:text-foreground">
                  <Link href="/shop">Continue Shopping</Link>
                </Button>
                <Button 
                  variant="ghost" 
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => clearCart.mutate()}
                >
                  Clear Cart
                </Button>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-sm border border-border shadow-sm p-6 sticky top-24">
              <h2 className="font-serif text-2xl mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal ({items.length} items)</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Tax</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="border-t border-border pt-4 mb-8">
                <div className="flex justify-between items-end">
                  <span className="font-medium text-lg">Total</span>
                  <span className="font-serif text-2xl">${total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-right">Prices are in USD.</p>
              </div>
              
              <Button 
                className="w-full h-12 text-base rounded-sm gap-2" 
                onClick={() => toast({ title: "Proceeding to checkout..." })}
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Button>
              
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4" /> Secure Checkout
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
