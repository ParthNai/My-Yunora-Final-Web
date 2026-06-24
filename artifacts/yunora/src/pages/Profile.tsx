import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/AuthContext";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { User, LogOut, Package, Heart, MapPin, CreditCard } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        toast({ title: "Logged out successfully" });
        queryClient.clear(); // clear all queries on logout
        setLocation("/");
      }
    }
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading || !user) return null;

  return (
    <div className="w-full bg-background min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6 max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <h1 className="font-serif text-4xl mb-2">My Account</h1>
            <p className="text-muted-foreground">Welcome back, {user.fullName.split(' ')[0]}</p>
          </div>
          <Button 
            variant="outline" 
            className="text-destructive hover:bg-destructive hover:text-white border-destructive"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Sidebar / Quick Links */}
          <div className="space-y-4">
            <Card className="border-border shadow-sm rounded-sm bg-white">
              <div className="p-4 bg-muted/30 border-b border-border font-medium">Menu</div>
              <div className="flex flex-col">
                <div className="flex items-center gap-3 p-4 border-b border-border text-primary bg-primary/5 cursor-pointer">
                  <User className="w-5 h-5" /> Account Details
                </div>
                <Link href="/wishlist">
                  <div className="flex items-center gap-3 p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors">
                    <Heart className="w-5 h-5 text-muted-foreground" /> Wishlist
                  </div>
                </Link>
                <div className="flex items-center gap-3 p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors text-muted-foreground">
                  <Package className="w-5 h-5" /> Orders (0)
                </div>
                <div className="flex items-center gap-3 p-4 border-b border-border hover:bg-muted/50 cursor-pointer transition-colors text-muted-foreground">
                  <MapPin className="w-5 h-5" /> Addresses
                </div>
                <div className="flex items-center gap-3 p-4 hover:bg-muted/50 cursor-pointer transition-colors text-muted-foreground">
                  <CreditCard className="w-5 h-5" /> Payment Methods
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            <Card className="border-border shadow-sm rounded-sm bg-white overflow-hidden">
              <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
                <h2 className="font-serif text-xl">Personal Information</h2>
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">Edit</Button>
              </div>
              <CardContent className="p-6">
                <div className="grid sm:grid-cols-2 gap-y-8 gap-x-12">
                  <div>
                    <p className="text-xs uppercase text-muted-foreground tracking-wider mb-1">Full Name</p>
                    <p className="font-medium">{user.fullName}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground tracking-wider mb-1">Email Address</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground tracking-wider mb-1">Mobile Number</p>
                    <p className="font-medium">{user.mobile || "Not provided"}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase text-muted-foreground tracking-wider mb-1">Password</p>
                    <p className="font-medium">••••••••</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid sm:grid-cols-2 gap-8">
              <Card className="border-border shadow-sm rounded-sm bg-white text-center p-8 hover:border-primary transition-colors cursor-pointer flex flex-col items-center justify-center h-48">
                <Package className="w-8 h-8 text-muted-foreground mb-4" />
                <h3 className="font-serif text-lg mb-1">No Orders Yet</h3>
                <p className="text-sm text-muted-foreground">Start shopping to see your history</p>
              </Card>
              
              <Link href="/wishlist">
                <Card className="border-border shadow-sm rounded-sm bg-white text-center p-8 hover:border-primary transition-colors cursor-pointer flex flex-col items-center justify-center h-48">
                  <Heart className="w-8 h-8 text-primary mb-4" />
                  <h3 className="font-serif text-lg mb-1">Your Wishlist</h3>
                  <p className="text-sm text-muted-foreground">View your saved items</p>
                </Card>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
