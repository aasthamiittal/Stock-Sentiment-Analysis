import React, { useState, useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { Grid, Typography, Box, Card, CardContent, Chip } from '@material-ui/core';
import TopBar from '../common/TopBar';
import { 
  getHoldOrders, 
  getActiveOrders, 
  getVoidOrders, 
  getClosedOrders, 
  getOnlineOrders 
} from '../../../utils/leap_helper';
import db from "../../../utils/db";

const useStyles = makeStyles({
  container: {
    backgroundColor: '#EBECEE',
    minHeight: '100vh',
    fontFamily: 'Nunito',
    paddingTop: '70px'
  },
  orderTypeSection: {
    backgroundColor: '#EBECEE',
    padding: '20px 0',
    display: 'flex',
    justifyContent: 'center',
    borderRadius: '6px',
    margin: '0 1rem',
    marginBottom: '1rem'
  },
  orderTypeButtonsContainer: {
    display: 'flex',
    borderRadius: '6px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    overflow: 'hidden'
  },
  orderTypeButton: {
    padding: '12px 40px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    minWidth: '80px',
    textAlign: 'center',
    margin: '0',
    border: 'none',
    borderRadius: '0',
    '&:first-child': {
      borderRadius: '8px 0 0 8px',
    },
    '&:last-child': {
      borderRadius: '0 8px 8px 0',
    },
    '&:not(:first-child)': {
      borderLeft: 'none',
    }
  },
  activeOrderType: {
    backgroundColor: '#194568',
    color: '#B2E01E',
    fontWeight: '600',
    position: 'relative',
    zIndex: '1',
  },
  inactiveOrderType: {
    backgroundColor: 'white',
    color: '#194568',
    fontWeight: '500',
  },
  ordersGrid: {
    padding: '0 1rem',
    gap: '1rem'
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid #e0e0e0',
    overflow: 'hidden',
    '&:hover': {
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      transform: 'translateY(-2px)'
    }
  },
  cardContent: {
    padding: '16px !important',
    '&:last-child': {
      paddingBottom: '16px !important'
    }
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '12px'
  },
  customerInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  customerName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2c3e50',
    fontFamily: 'Inter, sans-serif'
  },
  customerCode: {
    fontSize: '12px',
    color: '#7f8c8d',
    fontFamily: 'Inter, sans-serif'
  },
  orderTime: {
    fontSize: '12px',
    color: '#7f8c8d',
    fontFamily: 'Inter, sans-serif'
  },
  orderNumber: {
    fontSize: '48px',
    fontWeight: '700',
    color: '#2c3e50',
    lineHeight: '1',
    margin: '12px 0',
    fontFamily: 'Inter, sans-serif'
  },
  orderMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '16px'
  },
  serviceTypeChip: {
    fontSize: '12px',
    fontWeight: '600',
    height: '24px',
    borderRadius: '6px',
    fontFamily: 'Inter, sans-serif'
  },
  dineInChip: {
    backgroundColor: '#e8f5e8',
    color: '#27ae60'
  },
  deliveryChip: {
    backgroundColor: '#fff3cd',
    color: '#856404'
  },
  takeawayChip: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460'
  },
  platformChip: {
    fontSize: '11px',
    fontWeight: '600',
    height: '20px',
    borderRadius: '4px',
    color: 'white',
    fontFamily: 'Inter, sans-serif'
  },
  zomatoChip: {
    backgroundColor: '#e23744'
  },
  swiggyChip: {
    backgroundColor: '#fc8019'
  },
  orderFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '16px'
  },
  totalAmount: {
    fontSize: '18px',
    fontWeight: '700',
    color: '#2c3e50',
    fontFamily: 'Inter, sans-serif'
  },
  actionButton: {
    fontSize: '12px',
    padding: '8px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: '600',
    transition: 'all 0.2s ease',
    fontFamily: 'Inter, sans-serif'
  },
  acceptButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    '&:hover': {
      backgroundColor: '#229954'
    }
  },
  readyButton: {
    backgroundColor: '#f39c12',
    color: 'white',
    '&:hover': {
      backgroundColor: '#e67e22'
    }
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '200px'
  },
  emptyContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '200px',
    color: '#7f8c8d'
  }
});

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

const AllOrders = () => {
  const classes = useStyles();
  const orderTypes = ['Active Orders', 'Hold Orders', 'Close Orders', 'Void Orders', 'Online Orders'];
  const [orderType, setOrderType] = useState('Active Orders');
  const [holdOrders, setHoldOrders] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const [closedOrders, setClosedOrders] = useState([]);
  const [voidOrders, setVoidOrders] = useState([]);
  const [onlineOrders, setOnlineOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        
        if (orderType === 'Active Orders') {
          const result = await getActiveOrders();
          if (result.success) {
            setActiveOrders(result.data);
          }
        } else if (orderType === 'Hold Orders') {
          const result = await getHoldOrders();
          if (result.success) {
            setHoldOrders(result.data);
          }
        } else if (orderType === 'Close Orders') {
          const result = await getClosedOrders();
          if (result.success) {
            setClosedOrders(result.data);
          }
        } else if (orderType === 'Void Orders') {
          const result = await getVoidOrders();
          if (result.success) {
            setVoidOrders(result.data);
          }
        } else if (orderType === 'Online Orders') {
          const result = await getOnlineOrders();
          if (result.success) {
            setOnlineOrders(result.data);
          }
        }
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [orderType]);

  // Helper function to get display order number
  const getDisplayOrderNumber = (order, orderTypeValue) => {
    if (orderTypeValue === 'hold') {
      return order.hold_order_id ? order.hold_order_id.split('_')[1]?.substring(0, 3) : '109';
    }
    return order.order_no || order.invoice_no || order.order_id?.toString().substring(0, 3) || '109';
  };

  // Helper function to get customer info
  const getCustomerInfo = (order, orderTypeValue) => {
    if (orderTypeValue === 'hold') {
      return {
        name: order.order_data?.customer_name || 'Mohan Sharma',
        code: order.order_data?.customer_code || '23456889'
      };
    }
    
    // For other order types, extract from customer_details or use defaults
    const customerDetails = order.customer_details?.[0] || {};
    return {
      name: customerDetails.cust_first_name || order.customer_name || 'Mohan Sharma',
      code: customerDetails.cust_mobile || order.customer_code || '23456889'
    };
  };

  // Helper function to get order time
  const getOrderTime = (order) => {
    const dateStr = order.created_at || order.date_time || order.calender_date;
    if (!dateStr) return '09:05 AM';
    
    try {
      return new Date(dateStr).toLocaleTimeString([], {
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true
      });
    } catch {
      return '09:05 AM';
    }
  };

  // Helper function to get service type
  const getServiceType = (order, orderTypeValue) => {
    if (orderTypeValue === 'hold') {
      return order.order_data?.order_type || 'Dine In';
    }
    return order.order_type || order.selectedOrderType?.order_type || 'Dine In';
  };

  // Helper function to get platform
  const getPlatform = (order, orderTypeValue) => {
    if (orderTypeValue === 'hold') {
      return order.order_data?.platform;
    }
    return order.platform || order.order_source_code;
  };

  // Helper function to get total amount
  const getTotalAmount = (order, orderTypeValue) => {
    if (orderTypeValue === 'hold') {
      return order.order_data?.total_amount || 800;
    }
    return order.total_amount || order.transaction_grand_amount || order.sub_total || 800;
  };

  const renderOrderCard = (order, orderTypeValue = 'active') => {
    const customerInfo = getCustomerInfo(order, orderTypeValue);
    const orderTime = getOrderTime(order);
    const displayOrderNumber = getDisplayOrderNumber(order, orderTypeValue);
    const serviceType = getServiceType(order, orderTypeValue);
    const platform = getPlatform(order, orderTypeValue);
    const totalAmount = getTotalAmount(order, orderTypeValue);

    return (
      <Grid key={order.hold_order_id || order.order_id || order._id} item xs={12} sm={6} md={4} lg={3}>
        <Card className={classes.orderCard}>
          <CardContent className={classes.cardContent}>
            <div className={classes.orderHeader}>
              <div className={classes.customerInfo}>
                <Typography className={classes.customerName}>
                  {customerInfo.name}
                </Typography>
                <Typography className={classes.customerCode}>
                  {customerInfo.code}
                </Typography>
              </div>
              <Typography className={classes.orderTime}>
                {orderTime}
              </Typography>
            </div>

            <Typography className={classes.orderNumber}>
              {displayOrderNumber}
            </Typography>
            
            <div className={classes.orderMeta}>
              <Chip 
                label={serviceType}
                className={`${classes.serviceTypeChip} ${
                  serviceType === 'Dine In' ? classes.dineInChip :
                  serviceType === 'Delivery' ? classes.deliveryChip :
                  classes.takeawayChip
                }`}
              />
              {platform && (
                <Chip 
                  label={platform}
                  className={`${classes.platformChip} ${
                    platform.toLowerCase().includes('zomato') ? classes.zomatoChip : classes.swiggyChip
                  }`}
                />
              )}
            </div>

            <div className={classes.orderFooter}>
              <Typography className={classes.totalAmount}>
                ₹{totalAmount.toFixed(2)}
              </Typography>
              <button className={`${classes.actionButton} ${classes.acceptButton}`}>
                Accept
              </button>
            </div>
          </CardContent>
        </Card>
      </Grid>
    );
  };

  return (
    <div className={classes.container}>
      <TopBar userName="Guest" />
      
      {/* Order Type Section */}
      <Grid item className={classes.orderTypeSection}>
        <div className={classes.orderTypeButtonsContainer}>
          {orderTypes.map(type => (
            <button
              key={type}
              className={`
                ${classes.orderTypeButton} 
                ${orderType === type ? classes.activeOrderType : classes.inactiveOrderType}
              `}
              onClick={() => setOrderType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </Grid>

      <TabPanel value={orderType} index="Active Orders">
        {loading ? (
          <div className={classes.loadingContainer}>
            <Typography>Loading active orders...</Typography>
          </div>
        ) : activeOrders.length === 0 ? (
          <div className={classes.emptyContainer}>
            <Typography>No active orders found</Typography>
          </div>
        ) : (
          <Grid container spacing={2} className={classes.ordersGrid}>
            {activeOrders.map((order) => renderOrderCard(order, 'active'))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={orderType} index="Hold Orders">
        {loading ? (
          <div className={classes.loadingContainer}>
            <Typography>Loading hold orders...</Typography>
          </div>
        ) : holdOrders.length === 0 ? (
          <div className={classes.emptyContainer}>
            <Typography>No hold orders found</Typography>
          </div>
        ) : (
          <Grid container spacing={2} className={classes.ordersGrid}>
            {holdOrders.map((order) => renderOrderCard(order, 'hold'))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={orderType} index="Close Orders">
        {loading ? (
          <div className={classes.loadingContainer}>
            <Typography>Loading closed orders...</Typography>
          </div>
        ) : closedOrders.length === 0 ? (
          <div className={classes.emptyContainer}>
            <Typography>No closed orders found</Typography>
          </div>
        ) : (
          <Grid container spacing={2} className={classes.ordersGrid}>
            {closedOrders.map((order) => renderOrderCard(order, 'closed'))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={orderType} index="Void Orders">
        {loading ? (
          <div className={classes.loadingContainer}>
            <Typography>Loading void orders...</Typography>
          </div>
        ) : voidOrders.length === 0 ? (
          <div className={classes.emptyContainer}>
            <Typography>No void orders found</Typography>
          </div>
        ) : (
          <Grid container spacing={2} className={classes.ordersGrid}>
            {voidOrders.map((order) => renderOrderCard(order, 'void'))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={orderType} index="Online Orders">
        {loading ? (
          <div className={classes.loadingContainer}>
            <Typography>Loading online orders...</Typography>
          </div>
        ) : onlineOrders.length === 0 ? (
          <div className={classes.emptyContainer}>
            <Typography>No online orders found</Typography>
          </div>
        ) : (
          <Grid container spacing={2} className={classes.ordersGrid}>
            {onlineOrders.map((order) => renderOrderCard(order, 'online'))}
          </Grid>
        )}
      </TabPanel>
    </div>
  );
};

export default AllOrders;