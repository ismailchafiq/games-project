const mongoose = require("mongoose");
const User = require("./models/user.model");
const Cart = require("./models/cart.model");
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const nodemailer = require('nodemailer');
require('dotenv').config();
const jwt = require("jsonwebtoken");
const { authenticateToken } = require("./test/utilities");

const app = express();

app.use(cors({
    origin: "*"
}));
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/games-db';
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Connect to database
connectDB();

const RAWG_API_BASE = "https://api.rawg.io/api";
const RAWG_API_KEY = process.env.RAWG_API_KEY || '';

// Get all games
app.get("/api/games", async (req, res) => {
    try {
        const { page = 1, page_size = 20, search, ordering } = req.query;
        
        let url = `${RAWG_API_BASE}/games?page=${page}&page_size=${page_size}&key=${RAWG_API_KEY}`;
        
        if (search) url += `&search=${encodeURIComponent(search)}`;
        if (ordering) url += `&ordering=${ordering}`;
        
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data.results,
            count: response.data.count,
            next: response.data.next,
            previous: response.data.previous
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching games",
            error: error.message
        });
    }
});

// Get game by ID
app.get("/api/games/:id", async (req, res) => {
    try {
        const url = `${RAWG_API_BASE}/games/${req.params.id}?key=${RAWG_API_KEY}`;
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: "Game not found",
            error: error.message
        });
    }
});

// Get games by genre
app.get("/api/genres/:genre/games", async (req, res) => {
    try {
        const { page = 1, page_size = 20 } = req.query;
        
        let url = `${RAWG_API_BASE}/games?genres=${encodeURIComponent(req.params.genre)}&page=${page}&page_size=${page_size}&key=${RAWG_API_KEY}`;
        
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data.results,
            count: response.data.count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching games by genre",
            error: error.message
        });
    }
});

// Get all genres
app.get("/api/genres", async (req, res) => {
    try {
        const url = `${RAWG_API_BASE}/genres?page_size=50&key=${RAWG_API_KEY}`;
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data.results
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching genres",
            error: error.message
        });
    }
});

// Search games
app.get("/api/search", async (req, res) => {
    try {
        const { query, page = 1, page_size = 20 } = req.query;
        
        if (!query) {
            return res.status(400).json({
                success: false,
                message: "Search query is required"
            });
        }
        
        const url = `${RAWG_API_BASE}/games?search=${encodeURIComponent(query)}&page=${page}&page_size=${page_size}&key=${RAWG_API_KEY}`;
        
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data.results,
            count: response.data.count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error searching games",
            error: error.message
        });
    }
});

// Get top rated games
app.get("/api/games/top-rated", async (req, res) => {
    try {
        const { page = 1, page_size = 20 } = req.query;
        
        const url = `${RAWG_API_BASE}/games?ordering=-rating&page=${page}&page_size=${page_size}&key=${RAWG_API_KEY}`;
        
        const response = await axios.get(url);
        
        res.json({
            success: true,
            data: response.data.results,
            count: response.data.count
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching top rated games",
            error: error.message
        });
    }

});

// Health check
app.get("/", (req, res) => {
    res.json({ data: "RAWG Games API is running!" });
});

// Auth Routes
app.post("/api/auth/signup", async (req, res) => {
    try {
        const { fullname, email, password, confirmPassword } = req.body;

        if (!fullname || !email || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match",
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email already registered",
            });
        }

        // Hash password (you need bcryptjs installed)
        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
            fullname,
            email,
            passwordHash: hashedPassword,
        });

        await newUser.save();

        // Generate token
        const token = jwt.sign(
            { userId: newUser._id, email: newUser.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: newUser._id,
                fullname: newUser.fullname,
                email: newUser.email,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error creating user",
            error: error.message,
        });
    }
});

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // Compare password
        const bcrypt = require('bcryptjs');
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // Generate token
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                fullname: user.fullname,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error logging in",
            error: error.message,
        });
    }
});

app.post("/api/auth/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            // Don't reveal if email exists for security
            return res.json({
                success: true,
                message: "If that email is registered, a reset link has been sent",
            });
        }

        // In a real app, send email with reset link
        // For now, just confirm request was received
        res.json({
            success: true,
            message: "If that email is registered, a reset link has been sent",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error processing request",
            error: error.message,
        });
    }
});

//create accounte
app.post("/create-account", async (req, res) => {
    try{
        const { fullname, email, password } = req.body;

        if (!fullname || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const isUser = await User.findOne({ email });
        if (isUser) {
            return res.status(400).json({ message: "Email already registered" });
        }

        const newUser = new User({ fullname, email, password });
        await newUser.save();

        const token = jwt.sign(
            { userId: newUser._id, email: newUser.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: "Account created successfully",
            token,
            user: {
                id: newUser._id,
                fullname: newUser.fullname,
                email: newUser.email,
            },
        }); 

    }catch (error) {
        res.status(500).json({ message: "Error creating account", error: error.message });
    }
});

// login root
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET || 'your_secret_key',
            { expiresIn: '7d' }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                fullname: user.fullname,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({ message: "Error logging in", error: error.message });
    }
});

// Cart Routes
// Get user's cart
app.get("/api/cart", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        let cart = await Cart.findOne({ userId });
        
        if (!cart) {
            return res.json({
                success: true,
                data: { items: [], totalPrice: 0 }
            });
        }
        
        res.json({
            success: true,
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching cart",
            error: error.message
        });
    }
});

// Add item to cart
app.post("/api/cart/add", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const { gameId, name, image, price, quantity = 1 } = req.body;

        if (!gameId || !name || !image || !price) {
            return res.status(400).json({
                success: false,
                message: "Missing required fields: gameId, name, image, price"
            });
        }

        let cart = await Cart.findOne({ userId });
        
        if (!cart) {
            cart = new Cart({
                userId,
                items: [{ gameId, name, image, price, quantity }]
            });
        } else {
            // Check if item already exists
            const existingItem = cart.items.find(item => item.gameId === gameId);
            
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.items.push({ gameId, name, image, price, quantity });
            }
        }

        await cart.save();

        res.status(201).json({
            success: true,
            message: "Item added to cart",
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error adding to cart",
            error: error.message
        });
    }
});

// Remove item from cart
app.delete("/api/cart/remove/:gameId", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const gameId = parseInt(req.params.gameId);

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(item => item.gameId !== gameId);
        await cart.save();

        res.json({
            success: true,
            message: "Item removed from cart",
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error removing from cart",
            error: error.message
        });
    }
});

// Update item quantity
app.put("/api/cart/update/:gameId", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;
        const gameId = parseInt(req.params.gameId);
        const { quantity } = req.body;

        if (quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.find(item => item.gameId === gameId);
        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found in cart"
            });
        }

        item.quantity = quantity;
        await cart.save();

        res.json({
            success: true,
            message: "Item quantity updated",
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error updating cart",
            error: error.message
        });
    }
});

// Clear cart
app.delete("/api/cart/clear", authenticateToken, async (req, res) => {
    try {
        const userId = req.user.userId;

        const cart = await Cart.findOne({ userId });
        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = [];
        cart.totalPrice = 0;
        await cart.save();

        res.json({
            success: true,
            message: "Cart cleared",
            data: cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error clearing cart",
            error: error.message
        });
    }
});

// Send checkout email
app.post("/api/send-checkout-email", authenticateToken, async (req, res) => {
    try {
        const { cartItems, total, userEmail, userName } = req.body;

        // Configure email transporter
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'chafiqismailch@gmail.com',
                pass: process.env.EMAIL_PASSWORD || 'urfh mupm sicu dvyg'
            }
        });

        // Create email content
        let itemsHtml = '';
        cartItems.forEach(item => {
            itemsHtml += `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 12px; text-align: left;">${item.name}</td>
                    <td style="padding: 12px; text-align: center;">${item.quantity}</td>
                    <td style="padding: 12px; text-align: right;">${item.price} DH</td>
                    <td style="padding: 12px; text-align: right;">${(item.price * item.quantity).toFixed(2)} DH</td>
                </tr>
            `;
        });

        const mailOptions = {
            from: process.env.EMAIL_USER || 'noreply@gametown.com',
            to: 'chafiqismailch@gmail.com',
            cc: userEmail,
            subject: 'Order Confirmation - Game Town',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #0b2447 0%, #002b5b 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
                        <h1 style="margin: 0; font-size: 28px;">🛒 Order Confirmation</h1>
                        <p style="margin: 10px 0 0 0; font-size: 16px;">Thank you for your purchase!</p>
                    </div>

                    <div style="padding: 30px; background-color: #f9f9f9;">
                        <h2 style="color: #0f172a; margin-top: 0;">Order Details</h2>
                        
                        <p style="margin: 15px 0;"><strong>Customer Name:</strong> ${userName}</p>
                        <p style="margin: 15px 0;"><strong>Email:</strong> ${userEmail}</p>
                        <p style="margin: 15px 0;"><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>

                        <h3 style="color: #0f172a; border-bottom: 2px solid #6dd5ff; padding-bottom: 10px; margin-top: 30px;">Items Ordered</h3>
                        
                        <table style="width: 100%; border-collapse: collapse;">
                            <thead>
                                <tr style="background-color: #0f172a; color: white;">
                                    <th style="padding: 12px; text-align: left;">Game Name</th>
                                    <th style="padding: 12px; text-align: center;">Quantity</th>
                                    <th style="padding: 12px; text-align: right;">Unit Price</th>
                                    <th style="padding: 12px; text-align: right;">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${itemsHtml}
                            </tbody>
                        </table>

                        <div style="background-color: white; padding: 20px; margin-top: 20px; border-radius: 8px; text-align: right;">
                            <p style="margin: 10px 0; font-size: 16px;"><strong>Subtotal:</strong> ${total.toFixed(2)} DH</p>
                            <p style="margin: 10px 0; font-size: 16px;"><strong>Shipping:</strong> Free</p>
                            <p style="margin: 15px 0; font-size: 20px; color: #22c55e;"><strong>Total Amount: ${total.toFixed(2)} DH</strong></p>
                        </div>

                        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin-top: 20px; border-left: 4px solid #22c55e;">
                            <p style="margin: 0; color: #1b5e20;"><strong>✓ Order Placed Successfully!</strong></p>
                            <p style="margin: 10px 0 0 0; color: #2e7d32; font-size: 14px;">Your order has been received and is being processed. You will receive another email with tracking information soon.</p>
                        </div>

                        <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 12px;">
                            This is an automated message from Game Town. Please do not reply to this email. If you have any questions, please contact our support team.
                        </p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: "Confirmation email sent successfully"
        });
    } catch (error) {
        console.error('Email error:', error);
        res.status(500).json({
            success: false,
            message: "Error sending email",
            error: error.message
        });
    }
});

// Contact form handler
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER || 'chafiqismailch@gmail.com',
                pass: process.env.EMAIL_PASSWORD || 'urfh mupm sicu dvyg'
            }
        });

        const mailOptions = {
            from: email,
            to: process.env.EMAIL_USER || 'chafiqismailch@gmail.com',
            subject: `Contact Form Submission from ${name}`,
            text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
        };

        await transporter.sendMail(mailOptions);

        res.json({ success: true, message: "Message sent successfully" });
    } catch (err) {
        console.error('Contact email error:', err);
        res.status(500).json({ success: false, message: "Error sending message" });
    }
});


const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;