import { useState } from "react";
import { useLocation, Link } from "wouter";
import { NavBar } from "@/components/nav-bar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Search, MapPin, Calendar as CalendarIcon, ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSalons } from "@/hooks/use-salons";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [date, setDate] = useState<Date>();
  
  const { data: featuredSalons } = useSalons();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (date) params.append("date", date.toISOString());
    setLocation(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <NavBar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-primary/5 pt-16 pb-32 md:pt-24 md:pb-48">
          <div className="container relative z-10 px-4 md:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="text-4xl font-display font-bold tracking-tight text-foreground sm:text-6xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                Book local self-care <br />
                <span className="text-primary italic">in seconds.</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-muted-foreground animate-in fade-in slide-in-from-bottom-6 duration-700 delay-150">
                Discover top-rated salons, spas, and barbershops near you. 
                Compare prices, read reviews, and book instantly.
              </p>

              <div className="mt-10 flex flex-col gap-4 p-4 bg-white rounded-2xl shadow-xl shadow-black/5 md:flex-row md:items-center md:p-2 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300 border border-border/50">
                <div className="relative flex-1">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input 
                    placeholder="Location or Salon Name" 
                    className="pl-10 border-0 bg-transparent focus-visible:ring-0 text-base"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="h-px w-full bg-border md:h-10 md:w-px" />
                
                <div className="relative flex-1">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"ghost"}
                        className={cn(
                          "w-full justify-start text-left font-normal text-base hover:bg-transparent px-3",
                          !date && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <Button size="lg" className="rounded-xl px-8" onClick={handleSearch}>
                  Search
                </Button>
              </div>
            </div>
          </div>
          
          {/* Decorative gradients */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
            <div className="absolute top-20 left-10 w-72 h-72 bg-accent/30 rounded-full blur-3xl opacity-50" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50" />
          </div>
        </section>

        {/* Featured Salons */}
        <section className="py-24 bg-white">
          <div className="container px-4 md:px-6">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-display font-bold">Featured Salons</h2>
                <p className="text-muted-foreground mt-2">Top rated by our community</p>
              </div>
              <Button variant="outline" asChild>
                <Link href="/search">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredSalons?.slice(0, 3).map((salon) => (
                <Link key={salon.id} href={`/salons/${salon.id}`}>
                  <div className="group cursor-pointer rounded-2xl border border-border bg-card overflow-hidden card-hover">
                    <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                      {/* Using Unsplash source with descriptive comment */}
                      {/* Salon interior modern clean bright */}
                      <img 
                        src={salon.imageUrl || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"} 
                        alt={salon.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-sm font-semibold flex items-center shadow-sm">
                        <Star className="w-3 h-3 text-primary fill-primary mr-1" />
                        {salon.rating || "New"}
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">{salon.category}</div>
                      <h3 className="text-xl font-bold font-display mb-2">{salon.name}</h3>
                      <div className="flex items-center text-muted-foreground text-sm mb-4">
                        <MapPin className="w-4 h-4 mr-1" />
                        {salon.address}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-24 bg-muted/30">
          <div className="container px-4 md:px-6">
            <h2 className="text-3xl font-display font-bold text-center mb-16">Explore Categories</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { name: "Haircut", icon: "✂️" },
                { name: "Shaving", icon: "🪒" },
                { name: "Facial", icon: "✨" },
                { name: "Massage", icon: "💆" }
              ].map((cat) => (
                <div 
                  key={cat.name} 
                  className="bg-white p-8 rounded-2xl text-center hover:shadow-lg transition-all cursor-pointer border border-border/50 hover:border-primary/50 group"
                  onClick={() => setLocation(`/search?category=${cat.name.toLowerCase()}`)}
                >
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">{cat.icon}</div>
                  <h3 className="font-semibold text-lg">{cat.name}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
