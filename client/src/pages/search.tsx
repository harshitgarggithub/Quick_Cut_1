import { useLocation } from "wouter";
import { NavBar } from "@/components/nav-bar";
import { Footer } from "@/components/footer";
import { useSalons } from "@/hooks/use-salons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search as SearchIcon, MapPin, Star, Filter } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchPage() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";

  const [search, setSearch] = useState(initialSearch);
  const { data: salons, isLoading } = useSalons({ search, category: initialCategory });

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      
      <main className="flex-1 bg-muted/10">
        <div className="bg-white border-b sticky top-16 z-40 shadow-sm">
          <div className="container px-4 py-4 md:px-6">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search salons..." 
                  className="pl-9 bg-muted/20"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
            </div>
          </div>
        </div>

        <div className="container px-4 py-8 md:px-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-display">
              {isLoading ? "Searching..." : `${salons?.length || 0} Results Found`}
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border bg-card p-4 space-y-4">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))
            ) : salons?.map((salon) => (
              <Link key={salon.id} href={`/salons/${salon.id}`}>
                <div className="group cursor-pointer rounded-2xl border bg-card overflow-hidden card-hover flex flex-col h-full">
                  <div className="aspect-video overflow-hidden bg-muted relative">
                    {/* Salon interior */}
                    <img 
                      src={salon.imageUrl || "https://images.unsplash.com/photo-1521590832896-7bbc1663f440?auto=format&fit=crop&q=80&w=800"} 
                      alt={salon.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-2 py-1 rounded-md text-xs font-bold flex items-center shadow-sm">
                      <Star className="w-3 h-3 text-primary fill-primary mr-1" />
                      {salon.rating}
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded-full">
                        {salon.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold font-display mb-1">{salon.name}</h3>
                    <div className="flex items-start text-muted-foreground text-sm mb-4">
                      <MapPin className="w-4 h-4 mr-1 mt-0.5 shrink-0" />
                      <span className="line-clamp-1">{salon.address}</span>
                    </div>
                    <div className="mt-auto pt-4 border-t flex justify-between items-center">
                      <span className="text-sm font-medium text-foreground">View Services</span>
                      <ArrowRight className="w-4 h-4 text-primary transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            
            {!isLoading && salons?.length === 0 && (
              <div className="col-span-full text-center py-24">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                  <SearchIcon className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No salons found</h3>
                <p className="text-muted-foreground">Try adjusting your search terms</p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

// Helper icon
function ArrowRight(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}
