import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Shop() {
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const initialCategory = searchParams.get("category");

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string | null>(initialCategory);
  
  const limit = 12;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: productsData, isLoading: isLoadingProducts } = useListProducts({
    page,
    limit,
    category: category || null,
    search: debouncedSearch || null,
  });

  const { data: categories } = useListCategories();

  const handleCategoryChange = (val: string) => {
    setCategory(val === "all" ? null : val);
    setPage(1);
  };

  const clearFilters = () => {
    setCategory(null);
    setSearchTerm("");
    setDebouncedSearch("");
    setPage(1);
  };

  return (
    <div className="w-full bg-background min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-4 md:px-6">
        {/* Page Header */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl md:text-5xl mb-4">The Collection</h1>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Explore our curated selection of premium furniture and decor, designed to elevate your living spaces.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8 bg-white p-4 rounded-lg shadow-sm border border-border">
          {/* Mobile Filter Trigger */}
          <div className="w-full md:hidden flex justify-between items-center">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle className="font-serif">Filters</SheetTitle>
                  <SheetDescription>Refine your product search</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-medium text-sm">Categories</h3>
                    <div className="flex flex-col gap-2">
                      <Button 
                        variant={category === null ? "default" : "ghost"} 
                        className="justify-start"
                        onClick={() => handleCategoryChange("all")}
                      >
                        All Categories
                      </Button>
                      {categories?.map((cat) => (
                        <Button 
                          key={cat.id}
                          variant={category === cat.slug ? "default" : "ghost"}
                          className="justify-start"
                          onClick={() => handleCategoryChange(cat.slug)}
                        >
                          {cat.name}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            
            <div className="text-sm text-muted-foreground">
              {productsData?.total || 0} Products
            </div>
          </div>

          {/* Desktop Filters */}
          <div className="hidden md:flex items-center gap-4 flex-1">
            <div className="w-64">
              <Select value={category || "all"} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {(category || debouncedSearch) && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground hover:text-foreground">
                Clear Filters <X className="w-3 h-3 ml-2" />
              </Button>
            )}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="hidden md:block text-sm text-muted-foreground whitespace-nowrap">
            {productsData?.total || 0} Products
          </div>
        </div>

        {/* Product Grid */}
        {isLoadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/5] w-full rounded-lg" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-3/4" />
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-1/4" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : productsData?.items.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-lg border border-border">
            <h3 className="font-serif text-2xl mb-2">No products found</h3>
            <p className="text-muted-foreground mb-6">We couldn't find any products matching your current filters.</p>
            <Button onClick={clearFilters}>Clear all filters</Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {productsData?.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {productsData && productsData.total > limit && (
              <div className="flex justify-center items-center gap-4 mt-16">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {page} of {Math.ceil(productsData.total / limit)}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= Math.ceil(productsData.total / limit)}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
