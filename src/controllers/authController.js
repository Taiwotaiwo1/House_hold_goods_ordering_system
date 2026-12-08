import {User} from "../models/Users.js";
import bcrypt from "bcryptjs";
import {generateToken} from "../utils/generateToken.js";

// Register user
export const registerUser = async (req, res) =>{
    try{
        const {name, email, password} = req.body;

        //validate required fields
        if(!name || !email || !password){
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        // Validate passwort length
        if(password.length < 8){
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }
        // Check existing email
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if(existingUser){
            return res.status(409).json({
                success: false,
                message:"Email already registered"
            });
        }

        //Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: 'customer'
        });

        // Generate token
        const token = generateToken(user._id, user.role);

        res.status(201).json({
            success: true,
            message: "Registration successful",
            token,
            user:{
                id: user._id,
                name: user.name,
                email:user.email,
                role: user.role
            }
        });
    }catch(error){
        // handling duplicate email race condition
        if(error.code === 11000){
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

//  Login user
export const loginUser = async (req, res) =>{
    try{
        const {email, password} = req.body;
        
        if(!email || !password){
            return res.status(400).json({
            success: false,
            message: "Email and password required"
        });
    }

    // find user and exlicitly retrieve password
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select('+password');

    if(!user){
        return res.status(401).json({
            success: false,
            message: "Invalid email or password"
        });
    }

    //Compare passwords
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password  
    );
 if(!isPasswordCorrect){
    return res.status(401).json({
        success: false,
        message: "Invalid email or password"
    });
 }   
 // Generate JWT
 const token = generateToken(user._id, user.role);
 res.status(200).json({
    success: true,
    message: "Login successful",
    token,
    usr:{
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    }
 });

}catch(error){
    res.status(500).json({
        success: false,
        message: error.message
    });
    }
}
