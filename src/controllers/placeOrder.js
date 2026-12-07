import mongoose from 'mongoose';
import Cart from '../models/cart.js';
import Order from '../models/order.js';
import Product from '../models/productModel.js';
import sendOrderConfirmationEmail from '../src/services/orderEmail.js';
import User from '../models/Users.js';

