import jwt from 'jsonwebtoken';
import {User} from '../models/Users.js';

// protect routes
export const protect = async(req, res, next) =>{
    try{
        let token;
        //check the authorization header
        if(req.headers.authorization.startsWith('Bearer')){
            token = req.headers.authorization.split(' ')[1];
        }

        if(!token){
            return res.status(401).json({
                success: false,
                message: 'Not authorized. Please login.'
            });
        }

        // verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // find user in database
        const user = await User.findById(decoded.id);

        if(!user){
            return res.status(401).json({
                success: false,
                message: 'User no longer exist'
            });
        }
        // Attach user to request
        req.user = user;
        next();
    } catch(error){
        return res.status(401).json({
            success:false,
            message: 'Invalid or expired token'
        });
    }
};
