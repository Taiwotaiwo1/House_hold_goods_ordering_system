import mongoose from "mongoose";
import {Cart} from "../models/cart.js";
import {Product} from "../models/productModel.js";

// add product to customer's cart;
export const addToCart = async (req, res) =>{
    try{
        const { productId, quantity } = req.body;

        // validate product Id
    if(!mongoose.Types.ObjectId.isValid(productId)){
        return res.status(400).json({
            success: false,
            message: "Invalid product ID"
        });
    }

    // validate quantity
    const requestedQuantity = quantity ===undefined ? 1 : quantity;
    if(
        !Number.isInteger(requestedQuantity) ||
        requestedQuantity < 1
    ){
        return res.status(400).json({
            success: false,
            message: "Quantity must be a positive whole number"
        });
    }

    // get the authenticated customer
    const userId = req.user._id;

    // find the product in mongoDB
    const product = await Product.findById(productId);

    if(!product){
        return res.status(404).json({
            success: false,
            message: "Product not found"
        });
    }

    // Check available stock
    if(product.quantity < requestedQuantity){
        return res.status(400).json({
            success: false,
            message: "Insufficient product stock",
            availableStock: product.quantity
        });   
    }

    // find customer's existing cart
    let cart = await Cart.findOne({user: userId});

    // create new cart if one does not exist
    if(!cart){
        cart = new Cart({
            user: userId,
            items: []
        });
    }

    // check whether product already exists in cart
    const existingItem = cart.items.find(
        item => item.product.toString() === productId
    );

    if(existingItem){
        // calculate new quantity
        const newQuantity =
        existingItem.quantity + requestedQuantity;

        // check stock against the new total quantity
        if(newQuantity > product.quantity){
            return res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available stock",
                availableStock: product.quantity,
                quantityAlreadyInCart: existingItem.quantity
            });
        }

        existingItem.quantity = newQuantity;
    }else{
        // add a new product to the cart
        cart.items.push({
            product:productId,
            quantity: requestedQuantity
        });
    }

    // save to cart
    await cart.save();

    // return updated cart with product details
    const updatedCart = await Cart.findById(cart._id)
    .populate("items.product", "name price category image quantity");

    return res.status(200).json({
        success: true,
        message: "Product added to cart successfully",
        cart: updatedCart
    });

    } catch (error) {
        console.error("Added to cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add product to cart"
        });
    }
};



// Get authenticated customer's cart
export const getCart = async (req, res) => {
  try {
    // 1. Get logged-in customer's ID
    const userId = req.user._id;

    // 2. Find customer's cart and populate product details
    const cart = await Cart.findOne({ user: userId })
      .populate(
        'items.product',
        'name price category image quantity'
      );

    // 3. Check whether cart exists
    if (!cart) {
      return res.status(200).json({
        success: true,
        message: 'Your cart is currently empty',
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0
        }
      });
    }

    // 4. Calculate subtotal for each item
    let totalPrice = 0;
    let totalItems = 0;

    const cartItems = cart.items.map((item) => {
      const product = item.product;

      // Handle a product that may have been deleted
      if (!product) {
        return null;
      }

      const subtotal = product.price * item.quantity;

      totalPrice += subtotal;
      totalItems += item.quantity;

      return {
        product: {
          _id: product._id,
          name: product.name,
          price: product.price,
          category: product.category,
          image: product.image
        },
        quantity: item.quantity,
        subtotal
      };
    }).filter(Boolean);

    // 5. Return cart information
    return res.status(200).json({
      success: true,
      message: 'Cart retrieved successfully',
      cart: {
        _id: cart._id,
        user: cart.user,
        items: cartItems,
        totalItems,
        totalPrice
      }
    });

  } catch (error) {
    console.error('Get cart error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve cart'
    });
  }
};


// Update quantity of an existing cart item
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    // 1. Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    // 2. Validate quantity
    if (
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive whole number'
      });
    }

    // 3. Find the authenticated customer's cart
    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Shopping cart not found'
      });
    }

    // 4. Find the product in the cart
    const cartItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Product not found in your cart'
      });
    }

    // 5. Check that the product still exists
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product no longer exists'
      });
    }

    // 6. Check available stock
    if (quantity > product.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Requested quantity exceeds available stock',
        availableStock: product.quantity
      });
    }

    // 7. Update quantity
    cartItem.quantity = quantity;

    // 8. Save updated cart
    await cart.save();

    // 9. Populate product details
    const updatedCart = await Cart.findById(cart._id)
      .populate(
        'items.product',
        'name price category image quantity'
      );

    return res.status(200).json({
      success: true,
      message: 'Cart item quantity updated successfully',
      cart: updatedCart
    });

  } catch (error) {
    console.error('Update cart item error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update cart item'
    });
  }
};


// Remove an individual product from customer's cart
export const removeCartItem = async (req, res) => {
  try {
    // 1. Get product ID from URL
    const { productId } = req.params;

    // 2. Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      });
    }

    // 3. Find authenticated customer's cart
    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Shopping cart not found'
      });
    }

    // 4. Check whether product exists in cart
    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    );

    if (!existingItem) {
      return res.status(404).json({
        success: false,
        message: 'Product not found in your cart'
      });
    }

    // 5. Remove selected product
    cart.items = cart.items.filter(
      item => item.product.toString() !== productId
    );

    // 6. Save updated cart
    await cart.save();

    // 7. Retrieve updated cart with product details
    const updatedCart = await Cart.findById(cart._id)
      .populate(
        'items.product',
        'name price category image quantity'
      );

    return res.status(200).json({
      success: true,
      message: 'Product removed from cart successfully',
      cart: updatedCart
    });

  } catch (error) {
    console.error('Remove cart item error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to remove product from cart'
    });
  }
};




// Clear all products from customer's cart
export const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({
      user: req.user._id
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Shopping cart not found'
      });
    }

    // Remove all items from the cart
    cart.items = [];

    await cart.save();

    return res.status(200).json({
      success: true,
      message: 'Shopping cart cleared successfully',
      cart: {
        _id: cart._id,
        user: cart.user,
        items: [],
        totalItems: 0,
        totalPrice: 0
      }
    });

  } catch (error) {
    console.error('Clear cart error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to clear shopping cart'
    });
  }
};
