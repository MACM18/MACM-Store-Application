import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import { Product, Category, StockMovement } from "@/types";
import { generateId, generateSKU } from "@/lib/utils";

export class InventoryService {
  // Products
  static async getProducts(storeId: string): Promise<Product[]> {
    try {
      const q = query(
        collection(db, "products"),
        where("storeId", "==", storeId),
        where("isActive", "==", true),
        orderBy("name")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
    } catch (error) {
      console.error("Get products error:", error);
      throw error;
    }
  }

  static async getProductById(productId: string): Promise<Product | null> {
    try {
      const docRef = doc(db, "products", productId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Product;
      }
      return null;
    } catch (error) {
      console.error("Get product error:", error);
      throw error;
    }
  }

  static async createProduct(
    productData: Omit<Product, "id" | "createdAt" | "updatedAt">
  ): Promise<Product> {
    try {
      const product: Omit<Product, "id"> = {
        ...productData,
        sku:
          productData.sku ||
          generateSKU(productData.name, productData.category),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "products"), product);
      return { id: docRef.id, ...product };
    } catch (error) {
      console.error("Create product error:", error);
      throw error;
    }
  }

  static async updateProduct(
    productId: string,
    updates: Partial<Product>
  ): Promise<void> {
    try {
      const docRef = doc(db, "products", productId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Update product error:", error);
      throw error;
    }
  }

  static async deleteProduct(productId: string): Promise<void> {
    try {
      const docRef = doc(db, "products", productId);
      await updateDoc(docRef, {
        isActive: false,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Delete product error:", error);
      throw error;
    }
  }

  static async getLowStockProducts(storeId: string): Promise<Product[]> {
    try {
      const q = query(
        collection(db, "products"),
        where("storeId", "==", storeId),
        where("isActive", "==", true)
      );
      const snapshot = await getDocs(q);
      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      return products.filter((product) => product.stock <= product.minStock);
    } catch (error) {
      console.error("Get low stock products error:", error);
      throw error;
    }
  }

  // Categories
  static async getCategories(storeId: string): Promise<Category[]> {
    try {
      const q = query(
        collection(db, "categories"),
        where("storeId", "==", storeId),
        where("isActive", "==", true),
        orderBy("name")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Category[];
    } catch (error) {
      console.error("Get categories error:", error);
      throw error;
    }
  }

  static async createCategory(
    categoryData: Omit<Category, "id" | "createdAt" | "updatedAt">
  ): Promise<Category> {
    try {
      const category: Omit<Category, "id"> = {
        ...categoryData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const docRef = await addDoc(collection(db, "categories"), category);
      return { id: docRef.id, ...category };
    } catch (error) {
      console.error("Create category error:", error);
      throw error;
    }
  }

  // Stock Movements
  static async addStockMovement(
    movementData: Omit<StockMovement, "id" | "createdAt">
  ): Promise<void> {
    try {
      const movement: Omit<StockMovement, "id"> = {
        ...movementData,
        createdAt: new Date(),
      };

      await addDoc(collection(db, "stock-movements"), movement);

      // Update product stock
      const productRef = doc(db, "products", movementData.productId);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const product = productSnap.data() as Product;
        let newStock = product.stock;

        if (movementData.type === "in") {
          newStock += movementData.quantity;
        } else if (movementData.type === "out") {
          newStock -= movementData.quantity;
        } else if (movementData.type === "adjustment") {
          newStock = movementData.quantity;
        }

        await updateDoc(productRef, {
          stock: Math.max(0, newStock),
          updatedAt: new Date(),
        });
      }
    } catch (error) {
      console.error("Add stock movement error:", error);
      throw error;
    }
  }

  static async getStockMovements(
    productId: string,
    limitCount: number = 50
  ): Promise<StockMovement[]> {
    try {
      const q = query(
        collection(db, "stock-movements"),
        where("productId", "==", productId),
        orderBy("createdAt", "desc"),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as StockMovement[];
    } catch (error) {
      console.error("Get stock movements error:", error);
      throw error;
    }
  }

  // Real-time subscriptions
  static subscribeToProducts(
    storeId: string,
    callback: (products: Product[]) => void
  ) {
    const q = query(
      collection(db, "products"),
      where("storeId", "==", storeId),
      where("isActive", "==", true),
      orderBy("name")
    );

    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      callback(products);
    });
  }

  static subscribeToLowStockProducts(
    storeId: string,
    callback: (products: Product[]) => void
  ) {
    const q = query(
      collection(db, "products"),
      where("storeId", "==", storeId),
      where("isActive", "==", true)
    );

    return onSnapshot(q, (snapshot) => {
      const products = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      const lowStockProducts = products.filter(
        (product) => product.stock <= product.minStock
      );
      callback(lowStockProducts);
    });
  }
}
