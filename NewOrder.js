import React, { useState, useEffect } from 'react';
import { Grid, Typography, IconButton, Button } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RemoveIcon from '@mui/icons-material/Remove';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import PrintIcon from '@mui/icons-material/Print';
import SendIcon from '@mui/icons-material/Send';
import SaveIcon from '@mui/icons-material/Save';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import InfoIcon from '@mui/icons-material/Info';
import TopBar from '../common/TopBar';
import ItemCart from '../common/ItemCart';
import MenuItems from '../common/MenuItems';
import {
    getAllOrders,
    getOrderType, saveOrder, placeOrder
} from "../../../utils/leap_helper";
import db from "../../../utils/db";

const useStyles = makeStyles({
    container: {
        backgroundColor: '#EBECEE',
        minHeight: '100vh',
        fontFamily: 'Nunito',
        marginTop: '5rem'
    },
    orderTypeContainer: {
        display: 'flex',
        gap: '1rem',
        marginBottom: '2rem',
        padding: '0 2rem'
    },
    orderTypeButton: {
        padding: '0.75rem 1.5rem',
        borderRadius: '8px',
        border: '2px solid #ddd',
        backgroundColor: '#fff',
        color: '#333',
        fontWeight: 'bold',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        '&:hover': {
            backgroundColor: '#f0f0f0'
        },
        '&.active': {
            backgroundColor: '#1976d2',
            color: '#fff',
            borderColor: '#1976d2'
        }
    },
    specialRequestContainer: {
        padding: '1rem 2rem',
        backgroundColor: '#fff',
        marginBottom: '1rem',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    specialRequestInput: {
        width: '100%',
        padding: '0.75rem',
        border: '1px solid #ddd',
        borderRadius: '4px',
        fontSize: '14px',
        fontFamily: 'Nunito',
        resize: 'vertical',
        minHeight: '60px'
    },
    actionButtons: {
        display: 'flex',
        gap: '1rem',
        padding: '1rem 2rem',
        justifyContent: 'flex-end'
    },
    actionButton: {
        padding: '0.75rem 1.5rem',
        borderRadius: '8px',
        fontWeight: 'bold',
        textTransform: 'none',
        fontSize: '14px'
    },
    printButton: {
        backgroundColor: '#2196f3',
        color: '#fff',
        '&:hover': {
            backgroundColor: '#1976d2'
        }
    },
    sendButton: {
        backgroundColor: '#4caf50',
        color: '#fff',
        '&:hover': {
            backgroundColor: '#388e3c'
        }
    },
    saveButton: {
        backgroundColor: '#ff9800',
        color: '#fff',
        '&:hover': {
            backgroundColor: '#f57c00'
        }
    }
});

// Mock data for initial cart (empty)
const cartData = [];

const NewOrder = () => {
    const classes = useStyles();
    const [cartItems, setCartItems] = useState(cartData);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedSubcategory, setSelectedSubcategory] = useState(null);
    const [orderType, setOrderType] = useState('Dine In');
    const [menuItems, setMenuItems] = useState([]); // Will store filtered items
    const [tenderData, setTenderData] = useState([]);
    const [addonData, setAddonData] = useState([]);
    const [itemData, setItemData] = useState([]);
    const [offerData, setOfferData] = useState([]);
    const [comboData, setComboData] = useState([]);
    const [printerData, setPrinterData] = useState([]);
    const [POSmediaData, setPOSmediaData] = useState([]);
    const [chargesData, setChargesData] = useState([]);
    const [categoryData, setCategoryData] = useState([]);
    const [subcategoryData, setSubcategoryData] = useState([]);
    const [visibleStartIndex, setVisibleStartIndex] = useState(0);
    const [orderTypes, setOrderTypes] = useState(['Dine In', 'Delivery', 'Take Away', 'Drive Thru']);
    const [isSaving, setIsSaving] = useState(false);
    const [specialRequest, setSpecialRequest] = useState("Enter Special Request");
    
    // Load data from IndexedDB (cached after login)
    const loadCachedData = async () => {
        try {
            const authDataRaw = localStorage.getItem("AuthData");
            if (!authDataRaw) {
                console.error('No auth data found');
                return;
            }

            const authData = JSON.parse(authDataRaw);
            const store_id = authData?.store_id || authData?.store_details?.store_id;

            if (!store_id) {
                console.error('No store ID found');
                return;
            }

            // Load all cached data from IndexedDB
            const [
                tenderResult,
                addonResult,
                itemResult,
                offerResult,
                comboResult,
                printerResult,
                POSmediaResult,
                chargesResult,
                categoryResult,
                subcategoryResult
            ] = await Promise.all([
                db.getData('tender', store_id),
                db.getData('addon', store_id),
                db.getData('item', store_id),
                db.getData('offer', store_id),
                db.getData('combo', store_id),
                db.getData('printer', store_id),
                db.getData('POSmedia', store_id),
                db.getData('charges', store_id),
                db.getData('category', store_id),
                db.getData('subcategory', store_id)
            ]);

            setTenderData(tenderResult || []);
            setAddonData(addonResult || []);
            setItemData(itemResult || []);
            setOfferData(offerResult || []);
            setComboData(comboResult || []);
            setPrinterData(printerResult || []);
            setPOSmediaData(POSmediaResult || []);
            setChargesData(chargesResult || []);
            setCategoryData(categoryResult || []);
            setSubcategoryData(subcategoryResult || []);

            // Set initial menu items (all items)
            setMenuItems(itemResult || []);

        } catch (error) {
            console.error('Error loading cached data:', error);
        }
    };

    // Handle order type selection
    const handleOrderTypeChange = (type) => {
        setOrderType(type);
    };

    // Handle special request change
    const handleSpecialRequestChange = (e) => {
        setSpecialRequest(e.target.value);
    };

    // Handle adding item to cart
    const handleAddToCart = (item) => {
        const existingItem = cartItems.find(cartItem => cartItem.id === item.id);
        
        if (existingItem) {
            setCartItems(cartItems.map(cartItem =>
                cartItem.id === item.id
                    ? { ...cartItem, quantity: cartItem.quantity + 1 }
                    : cartItem
            ));
        } else {
            setCartItems([...cartItems, { ...item, quantity: 1 }]);
        }
    };

    // Handle removing item from cart
    const handleRemoveFromCart = (itemId) => {
        setCartItems(cartItems.filter(item => item.id !== itemId));
    };

    // Handle quantity change in cart
    const handleQuantityChange = (itemId, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveFromCart(itemId);
        } else {
            setCartItems(cartItems.map(item =>
                item.id === itemId
                    ? { ...item, quantity: newQuantity }
                    : item
            ));
        }
    };

    // Handle category selection
    const handleCategorySelect = (category) => {
        setSelectedCategory(category);
        setSelectedSubcategory(null);
        
        // Filter items by category
        const filteredItems = itemData.filter(item => 
            item.category_id === category.id
        );
        setMenuItems(filteredItems);
    };

    // Handle subcategory selection
    const handleSubcategorySelect = (subcategory) => {
        setSelectedSubcategory(subcategory);
        
        // Filter items by subcategory
        const filteredItems = itemData.filter(item => 
            item.subcategory_id === subcategory.id
        );
        setMenuItems(filteredItems);
    };

    // Handle saving order
    const handleSaveOrder = async () => {
        if (cartItems.length === 0) {
            alert('Please add items to cart before saving');
            return;
        }

        setIsSaving(true);
        try {
            const orderData = {
                items: cartItems,
                orderType: orderType,
                specialRequest: specialRequest,
                total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                timestamp: new Date().toISOString()
            };

            await saveOrder(orderData);
            alert('Order saved successfully!');
            
            // Clear cart after successful save
            setCartItems([]);
            setSpecialRequest("Enter Special Request");
            
        } catch (error) {
            console.error('Error saving order:', error);
            alert('Error saving order. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    // Handle placing order
    const handlePlaceOrder = async () => {
        if (cartItems.length === 0) {
            alert('Please add items to cart before placing order');
            return;
        }

        try {
            const orderData = {
                items: cartItems,
                orderType: orderType,
                specialRequest: specialRequest,
                total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                timestamp: new Date().toISOString()
            };

            await placeOrder(orderData);
            alert('Order placed successfully!');
            
            // Clear cart after successful placement
            setCartItems([]);
            setSpecialRequest("Enter Special Request");
            
        } catch (error) {
            console.error('Error placing order:', error);
            alert('Error placing order. Please try again.');
        }
    };

    // Handle printing receipt
    const handlePrintReceipt = () => {
        if (cartItems.length === 0) {
            alert('No items to print');
            return;
        }

        // Implementation for printing receipt
        const receiptData = {
            items: cartItems,
            orderType: orderType,
            specialRequest: specialRequest,
            total: cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            timestamp: new Date().toLocaleString()
        };

        // Here you would implement the actual printing logic
        console.log('Printing receipt:', receiptData);
        alert('Receipt printed successfully!');
    };

    // Load data on component mount
    useEffect(() => {
        loadCachedData();
    }, []);

    return (
        <div className={classes.container}>
            <TopBar title="New Order" />
            
            {/* Order Type Selection */}
            <div className={classes.orderTypeContainer}>
                {orderTypes.map((type) => (
                    <button
                        key={type}
                        className={`${classes.orderTypeButton} ${orderType === type ? 'active' : ''}`}
                        onClick={() => handleOrderTypeChange(type)}
                    >
                        {type}
                    </button>
                ))}
            </div>

            {/* Special Request */}
            <div className={classes.specialRequestContainer}>
                <Typography variant="h6" gutterBottom>
                    Special Request
                </Typography>
                <textarea
                    className={classes.specialRequestInput}
                    value={specialRequest}
                    onChange={handleSpecialRequestChange}
                    placeholder="Enter any special requests..."
                />
            </div>

            {/* Main Content Grid */}
            <Grid container spacing={2} style={{ padding: '0 2rem' }}>
                {/* Left Side - Menu Items */}
                <Grid item xs={8}>
                    <MenuItems
                        items={menuItems}
                        categories={categoryData}
                        subcategories={subcategoryData}
                        selectedCategory={selectedCategory}
                        selectedSubcategory={selectedSubcategory}
                        onCategorySelect={handleCategorySelect}
                        onSubcategorySelect={handleSubcategorySelect}
                        onAddToCart={handleAddToCart}
                        visibleStartIndex={visibleStartIndex}
                        setVisibleStartIndex={setVisibleStartIndex}
                    />
                </Grid>

                {/* Right Side - Cart */}
                <Grid item xs={4}>
                    <ItemCart
                        items={cartItems}
                        onRemoveItem={handleRemoveFromCart}
                        onQuantityChange={handleQuantityChange}
                        orderType={orderType}
                        specialRequest={specialRequest}
                    />
                </Grid>
            </Grid>

            {/* Action Buttons */}
            <div className={classes.actionButtons}>
                <Button
                    variant="contained"
                    className={`${classes.actionButton} ${classes.printButton}`}
                    startIcon={<PrintIcon />}
                    onClick={handlePrintReceipt}
                >
                    Print Receipt
                </Button>
                
                <Button
                    variant="contained"
                    className={`${classes.actionButton} ${classes.saveButton}`}
                    startIcon={<SaveIcon />}
                    onClick={handleSaveOrder}
                    disabled={isSaving}
                >
                    {isSaving ? 'Saving...' : 'Save Order'}
                </Button>
                
                <Button
                    variant="contained"
                    className={`${classes.actionButton} ${classes.sendButton}`}
                    startIcon={<SendIcon />}
                    onClick={handlePlaceOrder}
                >
                    Place Order
                </Button>
            </div>
        </div>
    );
};

export default NewOrder;