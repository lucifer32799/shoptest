import { type User, type InsertUser, type Content, type InsertContent, type Product, type InsertProduct } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getContent(key: string): Promise<Content | undefined>;
  getAllContent(): Promise<Content[]>;
  upsertContent(content: InsertContent): Promise<Content>;
  
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private content: Map<string, Content>;
  private products: Map<string, Product>;

  constructor() {
    this.users = new Map();
    this.content = new Map();
    this.products = new Map();
    this.initializeDefaultData();
  }

  private initializeDefaultData() {
    // Initialize default content
    const defaultContent = [
      { key: "site-title", value: "CALIFORNIA LIFESTYLE CO.", type: "text" },
      { key: "hero-title-1", value: "VINTAGE CALIFORNIA VIBES", type: "text" },
      { key: "hero-subtitle-1", value: "Handcrafted 1970s inspired apparel for the modern dreamer", type: "text" },
      { key: "hero-cta-1", value: "SHOP COLLECTION", type: "text" },
      { key: "hero-title-2", value: "RETRO REBORN", type: "text" },
      { key: "hero-subtitle-2", value: "Where vintage meets contemporary comfort", type: "text" },
      { key: "hero-cta-2", value: "DISCOVER NOW", type: "text" },
      { key: "hero-title-3", value: "LIVE. LOVE. FLY.", type: "text" },
      { key: "hero-subtitle-3", value: "Join the tribe of dreamers and creators", type: "text" },
      { key: "hero-cta-3", value: "JOIN THE MOVEMENT", type: "text" },
      { key: "hero-bg-1", value: "https://images.unsplash.com/photo-1533450718592-29d45635f0a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080", type: "image" },
      { key: "hero-bg-2", value: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080", type: "image" },
      { key: "hero-bg-3", value: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080", type: "image" },
      { key: "about-title", value: "CALIFORNIA LIFESTYLE CO.", type: "text" },
      { key: "about-description", value: "California Lifestyle Co. is a 1970's inspired lifestyle brand. Hand-made and perfectly distressed hoodies and sweatpants are the foundation of what we do, but our aim is to unite a tribe of passionate individuals who want to inspire the world. Our garments are handmade in our California factory.", type: "text" },
      { key: "about-description-2", value: "We are a brand that believes the quality of the product is #1. For us, creating products that reflect our values and highlight the beauty of imperfection is the dream combo. Keeping our garments made in America is very important to us. We celebrate a time when music, surfing, and a love for community shaped our culture.", type: "text" },
      { key: "products-title", value: "SHOP OUR NEW & BEST", type: "text" },
      { key: "products-subtitle", value: "New Arrivals / Best Sellers", type: "text" },
      { key: "contact-title", value: "GET IN TOUCH", type: "text" },
      { key: "contact-description", value: "Join our tribe of passionate individuals. Questions, collaborations, or just want to say hello? We'd love to hear from you.", type: "text" },
      { key: "contact-email-title", value: "EMAIL", type: "text" },
      { key: "contact-email", value: "hello@californialifestyle.co", type: "text" },
      { key: "contact-phone-title", value: "PHONE", type: "text" },
      { key: "contact-phone", value: "+1 (555) 123-4567", type: "text" },
      { key: "contact-address-title", value: "LOCATION", type: "text" },
      { key: "contact-address", value: "Venice Beach, California", type: "text" },
      { key: "footer-brand", value: "CALIFORNIA LIFESTYLE CO.", type: "text" },
      { key: "footer-tagline", value: "Live. Love. Fly.", type: "text" },
      { key: "footer-copyright", value: "© 2024 California Lifestyle Co. All rights reserved.", type: "text" },
    ];

    defaultContent.forEach(item => {
      const id = randomUUID();
      this.content.set(item.key, { id, ...item });
    });

    // Initialize default products
    const defaultProducts = [
      {
        name: "5 STRIPE HOODIE - VINTAGE WHITE",
        price: "$189.00 USD",
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL", "+1"],
        category: "hoodie",
        colors: ["White", "Cream"],
        tags: ["vintage", "classic", "bestseller"],
        inStock: "true",
        featured: "true"
      },
      {
        name: "5 STRIPE SWEATPANTS - VINTAGE WHITE",
        price: "$156.00 USD",
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL"],
        category: "sweatpants",
        colors: ["White", "Cream"],
        tags: ["vintage", "classic", "comfortable"],
        inStock: "true",
        featured: "true"
      },
      {
        name: "5 STRIPE HOODIE - VINTAGE WHITE // BLUE",
        price: "$189.00 USD",
        image: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL", "+1"],
        category: "hoodie",
        colors: ["White", "Blue"],
        tags: ["vintage", "striped", "california"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "5 STRIPE SWEATPANTS - VINTAGE WHITE // BLUE",
        price: "$156.00 USD",
        image: "https://images.unsplash.com/photo-1434682772747-f16d3ea162c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL"],
        category: "sweatpants",
        colors: ["White", "Blue"],
        tags: ["vintage", "striped", "california"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "5 STRIPE HOODIE - HEATHER GREY",
        price: "$189.00 USD",
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL", "+1"],
        category: "hoodie",
        colors: ["Grey", "Heather"],
        tags: ["neutral", "versatile", "classic"],
        inStock: "true",
        featured: "true"
      },
      {
        name: "5 STRIPE SWEATPANTS - HEATHER GREY",
        price: "$156.00 USD",
        image: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL"],
        category: "sweatpants",
        colors: ["Grey", "Heather"],
        tags: ["neutral", "versatile", "comfortable"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "5 STRIPE HOODIE - CHARCOAL",
        price: "$189.00 USD",
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL", "+1"],
        category: "hoodie",
        colors: ["Black", "Charcoal"],
        tags: ["dark", "modern", "sleek"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "5 STRIPE SWEATPANTS - CHARCOAL",
        price: "$156.00 USD",
        image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["S", "M", "L", "XL", "XXL"],
        category: "sweatpants",
        colors: ["Black", "Charcoal"],
        tags: ["dark", "modern", "comfortable"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "CLASSIC CREWNECK - SUNSET ORANGE",
        price: "$165.00 USD",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL"],
        category: "sweatshirt",
        colors: ["Orange", "Sunset"],
        tags: ["retro", "warm", "vibrant"],
        inStock: "true",
        featured: "true"
      },
      {
        name: "VINTAGE JOGGERS - NAVY",
        price: "$142.00 USD",
        image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["S", "M", "L", "XL", "XXL"],
        category: "joggers",
        colors: ["Navy", "Blue"],
        tags: ["athletic", "casual", "comfortable"],
        inStock: "true",
        featured: "false"
      },
      {
        name: "RETRO WINDBREAKER - MULTI",
        price: "$225.00 USD",
        image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["S", "M", "L", "XL"],
        category: "jacket",
        colors: ["Multi", "Rainbow"],
        tags: ["windbreaker", "colorful", "retro"],
        inStock: "false",
        featured: "true"
      },
      {
        name: "CALIFORNIA TANK - WHITE",
        price: "$89.00 USD",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=500",
        sizes: ["XS", "S", "M", "L", "XL"],
        category: "tank",
        colors: ["White"],
        tags: ["summer", "light", "california"],
        inStock: "true",
        featured: "false"
      }
    ];

    defaultProducts.forEach(product => {
      const id = randomUUID();
      this.products.set(id, { id, ...product });
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getContent(key: string): Promise<Content | undefined> {
    return this.content.get(key);
  }

  async getAllContent(): Promise<Content[]> {
    return Array.from(this.content.values());
  }

  async upsertContent(insertContent: InsertContent): Promise<Content> {
    const existing = this.content.get(insertContent.key);
    if (existing) {
      const updated = { ...existing, ...insertContent };
      this.content.set(insertContent.key, updated);
      return updated;
    } else {
      const id = randomUUID();
      const newContent: Content = { id, ...insertContent };
      this.content.set(insertContent.key, newContent);
      return newContent;
    }
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { id, ...insertProduct };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const existing = this.products.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.products.set(id, updated);
    return updated;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
}

export const storage = new MemStorage();
