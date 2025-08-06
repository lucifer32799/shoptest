import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EditableText } from "./editable-text";
import { EditableImage } from "./editable-image";
import { Button } from "@/components/ui/button";

const heroSlides = [
  {
    bgKey: "hero-bg-1",
    titleKey: "hero-title-1",
    subtitleKey: "hero-subtitle-1",
    ctaKey: "hero-cta-1",
    defaultBg: "https://images.unsplash.com/photo-1533450718592-29d45635f0a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
    defaultTitle: "VINTAGE CALIFORNIA VIBES",
    defaultSubtitle: "Handcrafted 1970s inspired apparel for the modern dreamer",
    defaultCta: "SHOP COLLECTION",
    alignment: "left",
    ctaColor: "bg-sunset-orange text-white",
  },
  {
    bgKey: "hero-bg-2",
    titleKey: "hero-title-2",
    subtitleKey: "hero-subtitle-2",
    ctaKey: "hero-cta-2",
    defaultBg: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
    defaultTitle: "RETRO REBORN",
    defaultSubtitle: "Where vintage meets contemporary comfort",
    defaultCta: "DISCOVER NOW",
    alignment: "right",
    ctaColor: "bg-golden-yellow text-deep-charcoal",
  },
  {
    bgKey: "hero-bg-3",
    titleKey: "hero-title-3",
    subtitleKey: "hero-subtitle-3",
    ctaKey: "hero-cta-3",
    defaultBg: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080",
    defaultTitle: "LIVE. LOVE. FLY.",
    defaultSubtitle: "Join the tribe of dreamers and creators",
    defaultCta: "JOIN THE MOVEMENT",
    alignment: "center",
    ctaColor: "bg-white text-deep-charcoal",
  },
];

export function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const previousSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      <div className="hero-carousel relative overflow-hidden">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`hero-slide ${index === currentSlide ? 'active' : ''} relative h-screen`}
            data-testid={`hero-slide-${index}`}
          >
            <EditableImage
              contentKey={slide.bgKey}
              defaultSrc={slide.defaultBg}
              className="absolute inset-0 w-full h-full object-cover"
              data-testid={`hero-bg-${index}`}
            />
            <div className="absolute inset-0 bg-black bg-opacity-30"></div>
            <div 
              className={`relative z-10 container mx-auto px-4 h-full flex items-center ${
                slide.alignment === 'center' ? 'justify-center' : 
                slide.alignment === 'right' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div 
                className={`max-w-2xl text-white ${
                  slide.alignment === 'center' ? 'text-center' : 
                  slide.alignment === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                <EditableText
                  contentKey={slide.titleKey}
                  className="text-5xl md:text-7xl font-retro font-bold mb-6 leading-tight"
                  defaultValue={slide.defaultTitle}
                  data-testid={`hero-title-${index}`}
                />
                <EditableText
                  contentKey={slide.subtitleKey}
                  className="text-xl md:text-2xl mb-8 font-light"
                  defaultValue={slide.defaultSubtitle}
                  data-testid={`hero-subtitle-${index}`}
                />
                <Button 
                  className={`${slide.ctaColor} px-8 py-4 text-lg font-semibold rounded hover:opacity-90 transition-opacity`}
                  data-testid={`hero-cta-${index}`}
                >
                  <EditableText
                    contentKey={slide.ctaKey}
                    defaultValue={slide.defaultCta}
                  />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Carousel Controls */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1/2 left-4 transform -translate-y-1/2 text-white text-2xl hover:text-sunset-orange transition-colors z-20"
        onClick={previousSlide}
        data-testid="carousel-prev"
      >
        <ChevronLeft className="w-8 h-8" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-1/2 right-4 transform -translate-y-1/2 text-white text-2xl hover:text-sunset-orange transition-colors z-20"
        onClick={nextSlide}
        data-testid="carousel-next"
      >
        <ChevronRight className="w-8 h-8" />
      </Button>

      {/* Carousel Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
        {heroSlides.map((_, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            className={`w-3 h-3 rounded-full p-0 ${
              index === currentSlide 
                ? 'bg-white' 
                : 'bg-white bg-opacity-50 hover:bg-opacity-100'
            } transition-opacity`}
            onClick={() => goToSlide(index)}
            data-testid={`carousel-indicator-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
