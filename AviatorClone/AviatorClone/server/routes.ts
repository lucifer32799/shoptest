import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContentSchema, insertProductSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { z } from "zod";

// Set up multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

const adminPasswordSchema = z.object({
  password: z.string()
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin authentication
  app.post('/api/admin/login', async (req, res) => {
    try {
      const { password } = adminPasswordSchema.parse(req.body);
      
      // In production, use proper password hashing and database lookup
      const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
      
      if (password === adminPassword) {
        // In production, use proper session management or JWT
        res.json({ success: true, token: "admin_token" });
      } else {
        res.status(401).json({ message: "Invalid password" });
      }
    } catch (error) {
      res.status(400).json({ message: "Invalid request" });
    }
  });

  // Content management
  app.get('/api/content', async (req, res) => {
    try {
      const content = await storage.getAllContent();
      const contentMap = content.reduce((acc, item) => {
        acc[item.key] = item.value;
        return acc;
      }, {} as Record<string, string>);
      res.json(contentMap);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.get('/api/content/:key', async (req, res) => {
    try {
      const content = await storage.getContent(req.params.key);
      if (!content) {
        return res.status(404).json({ message: "Content not found" });
      }
      res.json(content);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.post('/api/content', async (req, res) => {
    try {
      const contentData = insertContentSchema.parse(req.body);
      const content = await storage.upsertContent(contentData);
      res.json(content);
    } catch (error) {
      res.status(400).json({ message: "Invalid content data" });
    }
  });

  // Products management with filtering and pagination
  app.get('/api/products', async (req, res) => {
    try {
      const { 
        category, 
        color, 
        size, 
        tag, 
        inStock, 
        featured, 
        page = '1', 
        limit = '12',
        search 
      } = req.query;
      
      let products = await storage.getAllProducts();
      
      // Apply filters
      if (category) {
        products = products.filter(p => p.category === category);
      }
      if (color) {
        products = products.filter(p => p.colors?.includes(color as string));
      }
      if (size) {
        products = products.filter(p => p.sizes?.includes(size as string));
      }
      if (tag) {
        products = products.filter(p => p.tags?.includes(tag as string));
      }
      if (inStock) {
        products = products.filter(p => p.inStock === inStock);
      }
      if (featured) {
        products = products.filter(p => p.featured === featured);
      }
      if (search) {
        const searchTerm = (search as string).toLowerCase();
        products = products.filter(p => 
          p.name.toLowerCase().includes(searchTerm) ||
          p.tags?.some(tag => tag.toLowerCase().includes(searchTerm))
        );
      }
      
      // Pagination
      const pageNum = parseInt(page as string);
      const limitNum = parseInt(limit as string);
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;
      
      const paginatedProducts = products.slice(startIndex, endIndex);
      
      res.json({
        products: paginatedProducts,
        total: products.length,
        page: pageNum,
        limit: limitNum,
        hasMore: endIndex < products.length
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  app.get('/api/products/:id', async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  app.post('/api/products', async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.put('/api/products/:id', async (req, res) => {
    try {
      const updates = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(400).json({ message: "Invalid product data" });
    }
  });

  app.delete('/api/products/:id', async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Bulk product import
  app.post('/api/products/bulk', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // In a real implementation, parse CSV/Excel file
      // For demo, create sample products
      const sampleProducts = [
        {
          name: "SAMPLE HOODIE - BLACK",
          price: "$199.00 USD",
          image: `https://images.unsplash.com/photo-${Date.now()}?w=400&h=500&fit=crop`,
          sizes: ["S", "M", "L", "XL"],
          category: "hoodie",
          colors: ["Black"],
          tags: ["sample", "imported"],
          inStock: "true",
          featured: "false"
        },
        {
          name: "SAMPLE SWEATPANTS - NAVY",
          price: "$165.00 USD", 
          image: `https://images.unsplash.com/photo-${Date.now() + 1}?w=400&h=500&fit=crop`,
          sizes: ["S", "M", "L", "XL"],
          category: "sweatpants",
          colors: ["Navy"],
          tags: ["sample", "imported"],
          inStock: "true",
          featured: "false"
        }
      ];
      
      const createdProducts = [];
      for (const productData of sampleProducts) {
        const product = await storage.createProduct(productData);
        createdProducts.push(product);
      }
      
      res.json({ 
        message: `Successfully imported ${createdProducts.length} products`,
        products: createdProducts 
      });
    } catch (error) {
      res.status(500).json({ message: "Bulk import failed" });
    }
  });

  // Image upload endpoint
  app.post('/api/upload', upload.single('image'), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      // In production, upload to cloud storage (S3, Cloudinary, etc.)
      // For now, return a placeholder URL
      const imageUrl = `https://images.unsplash.com/photo-${Date.now()}?w=400&h=500&fit=crop`;
      
      res.json({ url: imageUrl });
    } catch (error) {
      res.status(500).json({ message: "Upload failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
