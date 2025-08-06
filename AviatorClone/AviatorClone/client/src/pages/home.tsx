import { useQuery } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { AdminPanel } from "@/components/admin-panel";
import { AdminLogin } from "@/components/admin-login";
import { HeroCarousel } from "@/components/hero-carousel";
import { EnhancedProductGrid } from "@/components/enhanced-product-grid";
import { EditableText } from "@/components/editable-text";
import { EditableImage } from "@/components/editable-image";
import { Button } from "@/components/ui/button";
import { Settings, Instagram, Twitter, Facebook } from "lucide-react";
import { SiTiktok } from "react-icons/si";

export default function Home() {
  const { isAdminMode, showLoginModal, setShowLoginModal } = useAdmin();

  const { data: content = {} } = useQuery({
    queryKey: ['/api/content'],
  });

  return (
    <div className="min-h-screen bg-vintage-white text-deep-charcoal">
      {/* Admin Components */}
      {isAdminMode && <AdminPanel />}
      <AdminLogin 
        open={showLoginModal} 
        onOpenChange={setShowLoginModal}
      />

      {/* Navigation */}
      <nav 
        className="bg-vintage-white border-b border-warm-gray/20 sticky top-0 z-30"
        style={{ marginTop: isAdminMode ? '72px' : '0' }}
        data-testid="main-navigation"
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center">
              <EditableText
                contentKey="site-title"
                className="text-3xl font-retro font-bold text-classic-blue"
                defaultValue="CALIFORNIA LIFESTYLE CO."
                data-testid="site-title"
              />
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a 
                href="#home" 
                className="text-deep-charcoal hover:text-classic-blue transition-colors font-medium"
                data-testid="nav-home"
              >
                Home
              </a>
              <a 
                href="#products" 
                className="text-deep-charcoal hover:text-classic-blue transition-colors font-medium"
                data-testid="nav-products"
              >
                Shop
              </a>
              <a 
                href="#about" 
                className="text-deep-charcoal hover:text-classic-blue transition-colors font-medium"
                data-testid="nav-about"
              >
                About
              </a>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLoginModal(true)}
                className="text-warm-gray hover:text-classic-blue"
                data-testid="admin-login-button"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Carousel */}
      <section id="home" data-testid="hero-section">
        <HeroCarousel />
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-white" data-testid="about-section">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <EditableText
              contentKey="about-title"
              className="text-4xl md:text-6xl font-retro font-bold mb-8"
              defaultValue="CALIFORNIA LIFESTYLE CO."
              data-testid="about-title"
            />
            <div className="w-24 h-1 bg-sunset-orange mx-auto mb-8"></div>
            <EditableText
              contentKey="about-description"
              className="text-lg md:text-xl text-warm-gray leading-relaxed mb-8"
              defaultValue="California Lifestyle Co. is a 1970's inspired lifestyle brand. Hand-made and perfectly distressed hoodies and sweatpants are the foundation of what we do, but our aim is to unite a tribe of passionate individuals who want to inspire the world. Our garments are handmade in our California factory."
              data-testid="about-description"
            />
            <EditableText
              contentKey="about-description-2"
              className="text-lg md:text-xl text-warm-gray leading-relaxed"
              defaultValue="We are a brand that believes the quality of the product is #1. For us, creating products that reflect our values and highlight the beauty of imperfection is the dream combo. Keeping our garments made in America is very important to us. We celebrate a time when music, surfing, and a love for community shaped our culture."
              data-testid="about-description-2"
            />
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-20 bg-vintage-white" data-testid="products-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <EditableText
              contentKey="products-title"
              className="text-4xl md:text-6xl font-retro font-bold mb-4"
              defaultValue="SHOP OUR NEW & BEST"
              data-testid="products-title"
            />
            <EditableText
              contentKey="products-subtitle"
              className="text-xl text-warm-gray"
              defaultValue="New Arrivals / Best Sellers"
              data-testid="products-subtitle"
            />
          </div>
          <EnhancedProductGrid />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-12" data-testid="footer">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <EditableText
              contentKey="footer-brand"
              className="text-3xl font-retro font-bold mb-4"
              defaultValue="CALIFORNIA LIFESTYLE CO."
              data-testid="footer-brand"
            />
            <EditableText
              contentKey="footer-tagline"
              className="text-gray-400 mb-6"
              defaultValue="Live. Love. Fly."
              data-testid="footer-tagline"
            />
            <div className="text-sm text-gray-500">
              <EditableText
                contentKey="footer-copyright"
                defaultValue="© 2024 California Lifestyle Co. All rights reserved."
                data-testid="footer-copyright"
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
