import {
  mockCakes,
  mockUser,
  mockOrders,
  mockDeliverySlots,
  mockUsers,
} from './mockData';
import {
  Cake,
  User,
  Order,
  DeliverySlot,
  CartItem,
  WishlistItem,
} from '../types';

// Simulate network delay with random variation
const delay = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms + Math.random() * 200));

// API Error types
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Simulate network failures occasionally
const simulateNetworkFailure = () => {
  if (Math.random() < 0.05) {
    // 5% chance of network failure
    throw new ApiError('Network request failed', 503, 'NETWORK_ERROR');
  }
};

// Mock API responses with comprehensive error handling
export const api = {
  // Authentication
  login: async (
    email: string,
    password: string
  ): Promise<{ user: User; token: string }> => {
    await delay(800);
    simulateNetworkFailure();

    if (!email || !password) {
      throw new ApiError(
        'Email and password are required',
        400,
        'VALIDATION_ERROR'
      );
    }

    // Check all mock users (including the main mockUser)
    const user = mockUsers.find(u => u.email === email);
    if (user && password === 'password') {
      return {
        user,
        token: 'mock-jwt-token-' + Date.now(),
      };
    }

    throw new ApiError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  },

  signup: async (
    userData: Partial<User>
  ): Promise<{ user: User; token: string }> => {
    await delay(1000);
    simulateNetworkFailure();

    if (!userData.email || !userData.name) {
      throw new ApiError(
        'Name and email are required',
        400,
        'VALIDATION_ERROR'
      );
    }

    // Check if email already exists
    if (mockUsers.some(u => u.email === userData.email)) {
      throw new ApiError('Email already exists', 409, 'EMAIL_EXISTS');
    }

    const newUser: User = {
      id: Date.now().toString(),
      name: userData.name || '',
      email: userData.email || '',
      phone: userData.phone || '',
      dietaryPreferences: userData.dietaryPreferences || [],
    };

    return {
      user: newUser,
      token: 'mock-jwt-token-' + Date.now(),
    };
  },

  // Cakes
  getCakes: async (filters?: {
    search?: string;
    category?: string;
    dietaryTags?: string[];
    priceRange?: { min: number; max: number };
    sortBy?: 'price' | 'rating' | 'name';
    sortOrder?: 'asc' | 'desc';
  }): Promise<Cake[]> => {
    await delay(600);
    simulateNetworkFailure();

    let filteredCakes = [...mockCakes];

    // Search filter
    if (filters?.search) {
      const searchTerm = filters.search.toLowerCase();
      filteredCakes = filteredCakes.filter(
        cake =>
          cake.name.toLowerCase().includes(searchTerm) ||
          cake.description.toLowerCase().includes(searchTerm) ||
          cake.category.toLowerCase().includes(searchTerm) ||
          cake.bakeryName.toLowerCase().includes(searchTerm)
      );
    }

    // Category filter
    if (filters?.category) {
      filteredCakes = filteredCakes.filter(
        cake => cake.category === filters.category
      );
    }

    // Dietary tags filter
    if (filters?.dietaryTags && filters.dietaryTags.length > 0) {
      filteredCakes = filteredCakes.filter(cake =>
        filters.dietaryTags!.some(tag => cake.dietaryTags.includes(tag))
      );
    }

    // Price range filter
    if (filters?.priceRange) {
      filteredCakes = filteredCakes.filter(
        cake =>
          cake.price >= filters.priceRange!.min &&
          cake.price <= filters.priceRange!.max
      );
    }

    // Sorting
    if (filters?.sortBy) {
      filteredCakes.sort((a, b) => {
        let aValue: any, bValue: any;

        switch (filters.sortBy) {
          case 'price':
            aValue = a.price;
            bValue = b.price;
            break;
          case 'rating':
            aValue = a.rating;
            bValue = b.rating;
            break;
          case 'name':
            aValue = a.name.toLowerCase();
            bValue = b.name.toLowerCase();
            break;
          default:
            return 0;
        }

        const order = filters.sortOrder === 'desc' ? -1 : 1;
        return aValue < bValue ? -order : aValue > bValue ? order : 0;
      });
    }

    return filteredCakes;
  },

  getCakeById: async (id: string): Promise<Cake | null> => {
    await delay(400);
    simulateNetworkFailure();

    if (!id) {
      throw new ApiError('Cake ID is required', 400, 'VALIDATION_ERROR');
    }

    const cake = mockCakes.find(cake => cake.id === id);
    if (!cake) {
      throw new ApiError('Cake not found', 404, 'CAKE_NOT_FOUND');
    }

    return cake;
  },

  // Orders
  createOrder: async (orderData: {
    items: CartItem[];
    deliveryAddress: any;
    deliverySlot: DeliverySlot;
    paymentMethod: any;
  }): Promise<Order> => {
    await delay(1200);
    simulateNetworkFailure();

    if (!orderData.items || orderData.items.length === 0) {
      throw new ApiError(
        'Order must contain at least one item',
        400,
        'EMPTY_CART'
      );
    }

    if (!orderData.deliveryAddress) {
      throw new ApiError(
        'Delivery address is required',
        400,
        'MISSING_ADDRESS'
      );
    }

    if (!orderData.deliverySlot) {
      throw new ApiError('Delivery slot is required', 400, 'MISSING_SLOT');
    }

    // Simulate payment failure occasionally
    if (Math.random() < 0.1) {
      // 10% chance of payment failure
      throw new ApiError('Payment processing failed', 402, 'PAYMENT_FAILED');
    }

    const newOrder: Order = {
      id: Date.now().toString(),
      userId: mockUser.id,
      items: orderData.items,
      totalAmount: orderData.items.reduce(
        (sum, item) => sum + item.totalPrice,
        0
      ),
      status: 'pending',
      deliveryAddress: orderData.deliveryAddress,
      deliverySlot: orderData.deliverySlot,
      paymentMethod: orderData.paymentMethod,
      createdAt: new Date().toISOString(),
      estimatedDelivery: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ).toISOString(),
    };

    // Add to mock orders for future retrieval
    mockOrders.push(newOrder);

    return newOrder;
  },

  getOrders: async (userId: string): Promise<Order[]> => {
    await delay(500);
    simulateNetworkFailure();

    if (!userId) {
      throw new ApiError('User ID is required', 400, 'VALIDATION_ERROR');
    }

    return mockOrders.filter(order => order.userId === userId);
  },

  getOrderById: async (id: string): Promise<Order | null> => {
    await delay(300);
    simulateNetworkFailure();

    if (!id) {
      throw new ApiError('Order ID is required', 400, 'VALIDATION_ERROR');
    }

    const order = mockOrders.find(order => order.id === id);
    if (!order) {
      throw new ApiError('Order not found', 404, 'ORDER_NOT_FOUND');
    }

    return order;
  },

  updateOrderStatus: async (id: string, status: string): Promise<Order> => {
    await delay(400);
    simulateNetworkFailure();

    const order = mockOrders.find(order => order.id === id);
    if (!order) {
      throw new ApiError('Order not found', 404, 'ORDER_NOT_FOUND');
    }

    order.status = status as any;
    return order;
  },

  // Delivery slots
  getDeliverySlots: async (date?: string): Promise<DeliverySlot[]> => {
    await delay(400);
    simulateNetworkFailure();

    if (date) {
      const slots = mockDeliverySlots.filter(slot => slot.date === date);
      if (slots.length === 0) {
        throw new ApiError(
          'No delivery slots available for this date',
          404,
          'NO_SLOTS_AVAILABLE'
        );
      }
      return slots;
    }

    return mockDeliverySlots;
  },

  // User profile
  updateUserProfile: async (
    userId: string,
    updates: Partial<User>
  ): Promise<User> => {
    await delay(600);
    simulateNetworkFailure();

    if (!userId) {
      throw new ApiError('User ID is required', 400, 'VALIDATION_ERROR');
    }

    const user = mockUsers.find(u => u.id === userId);
    if (!user) {
      throw new ApiError('User not found', 404, 'USER_NOT_FOUND');
    }

    return { ...user, ...updates };
  },

  // Wishlist
  getWishlist: async (userId: string): Promise<WishlistItem[]> => {
    await delay(400);
    simulateNetworkFailure();

    // Mock wishlist data
    return [
      {
        id: '1',
        cakeId: '1',
        cake: mockCakes[0],
        addedAt: '2025-01-25T10:00:00Z',
      },
      {
        id: '2',
        cakeId: '3',
        cake: mockCakes[2],
        addedAt: '2025-01-24T15:30:00Z',
      },
    ];
  },

  addToWishlist: async (
    userId: string,
    cakeId: string
  ): Promise<WishlistItem> => {
    await delay(300);
    simulateNetworkFailure();

    const cake = mockCakes.find(c => c.id === cakeId);
    if (!cake) {
      throw new ApiError('Cake not found', 404, 'CAKE_NOT_FOUND');
    }

    return {
      id: Date.now().toString(),
      cakeId,
      cake,
      addedAt: new Date().toISOString(),
    };
  },

  removeFromWishlist: async (
    userId: string,
    wishlistItemId: string
  ): Promise<void> => {
    await delay(300);
    simulateNetworkFailure();

    // Mock removal - in real app would remove from database
    return;
  },

  // Search suggestions
  getSearchSuggestions: async (query: string): Promise<string[]> => {
    await delay(200);

    if (!query || query.length < 2) {
      return [];
    }

    const suggestions = [
      'chocolate cake',
      'vanilla sponge',
      'red velvet',
      'black forest',
      'strawberry cake',
      'eggless cake',
      'vegan chocolate',
      'gluten-free',
      'sugar-free',
      'birthday cake',
    ];

    return suggestions
      .filter(s => s.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 5);
  },
};
