
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export type Product = {
    id: number;
    name: string;
    sku: string;
    category: string;
    quantity: number;
    price: number;
    created_at: string;
    updated_at: string;
};

export type ProductInput = Omit<Product, "id" | "created_at" | "updated_at">;

type ProductsResponse = {
    products: Product[];
};

type ProductResponse = {
    product: Product;
    message: string;
};

async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    let response: Response;

    try {
        response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
    } catch {
        throw new Error("Unable to connect to the server. Check that the backend is running.");
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data as T;
}

export const productApi = {
    getAll: async (): Promise<Product[]> => {
        const data = await request<ProductsResponse>("/products");
        return data.products;
    },

    create: async (product: ProductInput): Promise<Product> => {
        const data = await request<ProductResponse>("/products", {
            method: "POST",
            body: JSON.stringify(product),
        });

        return data.product;
    },

    update: async (id: number, product: ProductInput): Promise<Product> => {
        const data = await request<ProductResponse>(`/products/${id}`, {
            method: "PUT",
            body: JSON.stringify(product),
        });

        return data.product;
    },

    delete: async (id: number): Promise<void> => {
        await request<{ message: string }>(`/products/${id}`, {
            method: "DELETE",
        });
    },
};
