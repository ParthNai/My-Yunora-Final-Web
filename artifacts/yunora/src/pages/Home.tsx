import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGetSummary } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { ArrowRight } from "lucide-react";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&q=80",
    title: "Discover Timeless Elegance",
    subtitle: "Curated collections for the modern home",
  },
  {
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1600&q=80",
    title: "Crafted for Living",
    subtitle: "Exceptional quality in every detail",
  },
  {
    image: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=1600&q=80",
    title: "Where Comfort Meets Design",
    subtitle: "Transform your daily rituals",
  },
  {
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1600&q=80",
    title: "Your Space, Reimagined",
    subtitle: "Inspiration for every room",
  },
  {
    image: "https://images.unsplash.com/photo-1584622781564-1d987f7333c1?w=1600&q=80",
    title: "Luxury, Within Reach",
    subtitle: "Accessible elegance for your home",
  }
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { data: summary } = useGetSummary();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[100dvh] w-full overflow-hidden bg-foreground">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-black/40 z-10" />
            <img
              src={slides[currentSlide].image}
              alt={slides[currentSlide].title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-white text-center px-4">
              <motion.span 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-sm md:text-base uppercase tracking-[0.2em] mb-4"
              >
                {slides[currentSlide].subtitle}
              </motion.span>
              <motion.h1 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="font-serif text-4xl md:text-6xl lg:text-7xl mb-8 max-w-4xl leading-tight"
              >
                {slides[currentSlide].title}
              </motion.h1>
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.8 }}
              >
                <Button asChild size="lg" className="bg-white text-black hover:bg-white/90 rounded-none px-8 py-6 text-sm uppercase tracking-wider">
                  <Link href="/shop">Explore Collection</Link>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide Indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex gap-3">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                idx === currentSlide ? "bg-white w-8" : "bg-white/50"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl mb-3">Shop by Category</h2>
              <p className="text-muted-foreground">Curated essentials for every room</p>
            </div>
            <Link href="/shop" className="hidden md:flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
              All Categories <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            {summary?.categories.slice(0, 4).map((category) => (
              <Link key={category.id} href={`/shop?category=${category.slug}`} className="group block">
                <div className="relative aspect-square overflow-hidden bg-muted mb-4">
                  {category.imageUrl ? (
                    <img 
                      src={category.imageUrl} 
                      alt={category.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center font-serif text-2xl text-muted-foreground/50">
                      {category.name[0]}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
                <h3 className="font-serif text-xl text-center group-hover:text-primary transition-colors">{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Featured Collection</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our most coveted pieces, chosen for their exceptional craftsmanship and enduring appeal.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {summary?.featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 bg-secondary">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="aspect-[4/3] overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1618220179428-22790b461013?w=1200&q=80" 
                alt="Craftsmanship" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="max-w-xl">
              <span className="text-primary uppercase tracking-wider text-sm font-medium mb-4 block">Our Story</span>
              <h2 className="font-serif text-3xl md:text-5xl mb-6 leading-tight">Crafting spaces that inspire.</h2>
              <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                At Yunora, we believe that your home should be a reflection of your unique style and a sanctuary for your soul. Our collections are thoughtfully curated to bring timeless elegance and uncompromising quality to every corner of your living space.
              </p>
              <Button asChild variant="outline" className="border-border hover:bg-foreground hover:text-background rounded-none px-8 py-6">
                <Link href="/about">Discover Yunora</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl mb-3">New Arrivals</h2>
              <p className="text-muted-foreground">The latest additions to our collection</p>
            </div>
            <Link href="/shop" className="hidden md:flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {summary?.newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
