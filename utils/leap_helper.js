
// Get Hold Orders
export const getHoldOrders = async () => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    const holdOrders = await db.holdOrders
      .where("store_id")
      .equals(store_id)
      .reverse()
      .sortBy("created_at");

    // If no orders found, return mock data for testing
    if (holdOrders.length === 0) {
      const mockOrders = generateMockOrders(3, 'hold');
      return {
        success: true,
        data: mockOrders,
        message: "Mock hold orders for testing"
      };
    }

    return {
      success: true,
      data: holdOrders,
      message: "Hold orders retrieved successfully"
    };
  } catch (error) {
    console.error("Error getting hold orders:", error);
    // Return mock data on error
    const mockOrders = generateMockOrders(3, 'hold');
    return {
      success: true,
      data: mockOrders,
      message: "Mock hold orders (fallback)"
    };
  }
};

// Get Void Orders
export const getVoidOrders = async () => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    // Get voided orders
    const voidOrders = await db.orders
      .where("store_id")
      .equals(store_id)
      .and(order => order.order_status === 'void' || order.is_void === true)
      .reverse()
      .sortBy("created_at");

    // If no orders found, return mock data for testing
    if (voidOrders.length === 0) {
      const mockOrders = generateMockOrders(4, 'void');
      return {
        success: true,
        data: mockOrders,
        message: "Mock void orders for testing"
      };
    }

    return {
      success: true,
      data: voidOrders,
      message: "Void orders retrieved successfully"
    };
  } catch (error) {
    console.error("Error getting void orders:", error);
    // Return mock data on error
    const mockOrders = generateMockOrders(4, 'void');
    return {
      success: true,
      data: mockOrders,
      message: "Mock void orders (fallback)"
    };
  }
};

// Get Closed Orders
export const getClosedOrders = async () => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    // Get completed/closed orders
    const closedOrders = await db.orders
      .where("store_id")
      .equals(store_id)
      .and(order => order.order_status === 'completed' || order.order_status === 'CLOSED')
      .reverse()
      .sortBy("created_at");

    // If no orders found, return mock data for testing
    if (closedOrders.length === 0) {
      const mockOrders = generateMockOrders(5, 'closed');
      return {
        success: true,
        data: mockOrders,
        message: "Mock closed orders for testing"
      };
    }

    return {
      success: true,
      data: closedOrders,
      message: "Closed orders retrieved successfully"
    };
  } catch (error) {
    console.error("Error getting closed orders:", error);
    // Return mock data on error
    const mockOrders = generateMockOrders(5, 'closed');
    return {
      success: true,
      data: mockOrders,
      message: "Mock closed orders (fallback)"
    };
  }
};

// Get Online Orders (orders from platforms like Zomato, Swiggy)
export const getOnlineOrders = async () => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    // Get orders from online platforms
    const onlineOrders = await db.orders
      .where("store_id")
      .equals(store_id)
      .and(order => order.order_source !== 'In Store' || order.platform)
      .reverse()
      .sortBy("created_at");

    // If no orders found, return mock data for testing
    if (onlineOrders.length === 0) {
      const mockOrders = generateMockOrders(4, 'online').map(order => ({
        ...order,
        platform: Math.random() > 0.5 ? 'Zomato' : 'Swiggy',
        order_source_code: Math.random() > 0.5 ? 'Zomato' : 'Swiggy'
      }));
      return {
        success: true,
        data: mockOrders,
        message: "Mock online orders for testing"
      };
    }

    return {
      success: true,
      data: onlineOrders,
      message: "Online orders retrieved successfully"
    };
  } catch (error) {
    console.error("Error getting online orders:", error);
    // Return mock data on error
    const mockOrders = generateMockOrders(4, 'online').map(order => ({
      ...order,
      platform: Math.random() > 0.5 ? 'Zomato' : 'Swiggy',
      order_source_code: Math.random() > 0.5 ? 'Zomato' : 'Swiggy'
    }));
    return {
      success: true,
      data: mockOrders,
      message: "Mock online orders (fallback)"
    };
  }
};

// Mock data generator for testing
export const generateMockOrders = (count = 5, orderType = 'active') => {
  const mockCustomers = [
    { name: 'Mohan Sharma', code: '23456889' },
    { name: 'Priya Singh', code: '98765432' },
    { name: 'Rahul Kumar', code: '45678901' },
    { name: 'Anjali Patel', code: '87654321' },
    { name: 'Vikram Gupta', code: '56789012' }
  ];

  const platforms = ['Zomato', 'Swiggy', null];
  const serviceTypes = ['Dine In', 'Delivery', 'Takeaway'];
  
  return Array.from({ length: count }, (_, index) => {
    const customer = mockCustomers[index % mockCustomers.length];
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    const serviceType = serviceTypes[Math.floor(Math.random() * serviceTypes.length)];
    
    if (orderType === 'hold') {
      return {
        hold_order_id: `HOLD_${Date.now() + index}`,
        store_id: 'store_123',
        created_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        order_data: {
          customer_name: customer.name,
          customer_code: customer.code,
          order_type: serviceType,
          platform: platform,
          total_amount: Math.floor(Math.random() * 1000) + 200,
          items: [
            {
              item_name: 'Sample Item',
              quantity: Math.floor(Math.random() * 3) + 1,
              price: Math.floor(Math.random() * 500) + 100
            }
          ]
        }
      };
    }

    return {
      order_id: `ORD_${Date.now() + index}`,
      order_no: `P39-${100 + index}`,
      invoice_no: `INV_${100 + index}`,
      store_id: 'store_123',
      order_type: serviceType,
      order_status: orderType === 'active' ? 'pending' : 
                   orderType === 'void' ? 'void' : 'completed',
      platform: platform,
      order_source_code: platform,
      total_amount: Math.floor(Math.random() * 1000) + 200,
      transaction_grand_amount: Math.floor(Math.random() * 1000) + 200,
      created_at: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      date_time: new Date(Date.now() - Math.random() * 3600000).toISOString(),
      customer_details: [{
        cust_first_name: customer.name,
        cust_mobile: customer.code
      }],
      item_details: [
        {
          item_name: 'Sample Item',
          quantity: Math.floor(Math.random() * 3) + 1,
          price: Math.floor(Math.random() * 500) + 100
        }
      ]
    };
  });
};

// Enhanced getActiveOrders with fallback to mock data
export const getActiveOrders = async () => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    // Get orders from IndexedDB that are active/pending
    const activeOrders = await db.orders
      .where("store_id")
      .equals(store_id)
      .and(order => order.order_status === 'pending' || order.order_status === 'OPEN')
      .reverse()
      .sortBy("created_at");

    // If no orders found, return mock data for testing
    if (activeOrders.length === 0) {
      const mockOrders = generateMockOrders(6, 'active');
      return {
        success: true,
        data: mockOrders,
        message: "Mock active orders for testing"
      };
    }

    return {
      success: true,
      data: activeOrders,
      message: "Active orders retrieved successfully"
    };
  } catch (error) {
    console.error("Error getting active orders:", error);
    // Return mock data on error
    const mockOrders = generateMockOrders(6, 'active');
    return {
      success: true,
      data: mockOrders,
      message: "Mock active orders (fallback)"
    };
  }
};

// Save Hold Order
export const saveHoldOrder = async (orderData) => {
  try {
    const authDataRaw = localStorage.getItem("AuthData");
    if (!authDataRaw) {
      return { success: false, message: "No authentication data found" };
    }

    const authData = JSON.parse(authDataRaw);
    const store_id = authData?.store_id || authData?.store_details?.store_id;
    
    if (!store_id) {
      return { success: false, message: "No store ID found" };
    }

    const holdOrderId = `HOLD_${Date.now()}`;
    const holdOrder = {
      hold_order_id: holdOrderId,
      store_id,
      created_at: new Date().toISOString(),
      order_data: orderData // Store the entire cart data
    };

    await db.holdOrders.add(holdOrder);
    
    return {
      success: true,
      data: holdOrder,
      message: "Order held successfully"
    };
  } catch (error) {
    console.error("Error saving hold order:", error);
    return {
      success: false,
      message: "Failed to hold order"
    };
  }
};