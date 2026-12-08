import {Product} from "../models/productModel.js";

// create product
export const createProduct = async (req, res) =>{
    try{
        const product = await 
        Product.create(req.body);
        
        res.status(201).json({
            message: 'Product created successfully',
            data: product
        });
    } catch(error){
        res.status(400).json({
            success: false,
            message:error.message
        });
    }
};

// get all product
export const getProducts = async(req, res) =>{
    try{
        const products = await Product.find();
        res.status(200).json({
            products
        });
    } catch(error){
        res.status(500).json({
            message: error.message
        });
    }
};

// get individual product by id;
export const getProductById = async (req, res)=>{
    try{
        const product = await Product.findById(req.params.id);
        if(!product){
            return res.status(404).json({
                message: 'Product not found'
            });
        }
        res.status(200).json({
            product
        });
    } catch(error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// update product 
export const updateProduct = async (req, res)=>{
    try{
        const { id } = req.params;
        const updatedProduct = await
        Product.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        // check if product exists
        if (!updatedProduct){
            return res.status(404).json({
                success:false,
                message: "Product not found"
            });
        }
        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: updatedProduct
        });
    } catch (error){
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
   

// delete product
export const deleteProduct = async (req, res) =>{
    try{
        const { id } = req.params;
        const deletedProduct = await
        Product.findByIdAndDelete(
            id,
            req.params,
        );
        if(!deletedProduct){
            return res.status(404).json({
                message: 'Product not found'
            });
        }
        res.status(200).json({
            message: 'Product deleted successfully'
        });
    } catch(error){
        res.status(400).json({
            message: error.message
        });
    }
};


// implement product search

//Escape special regex characters in searching
 const escapeRegex = (value) =>{
     return value.replace("/[.*+?^${}()|[\]\\g, '\\$&'");
 };

// search products
export const searchProducts = async (req, res) =>{
    try{
        const { search } = req.query;
        if (!search || !search.trim()){
            return res.status(400).json({
                success: false,
                message: 'Please provide search term'
            });
        }
        const searchTerm = escapeRegex(search.trim());

        const products = await Product.find({

            // seaarching options
            $or: [
                {
                    name: {$regex: searchTerm, 
                    $options: 'i' }
                },
                {description: {$regex: searchTerm,
                    $options: 'i'
                }},
                // {category: {$regex: searchTerm,
                //     $options: 'i'
                // }}
            ]
        });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// filter products by category and prices
export const getAllProducts = async (req, res) =>{
    try{
        const {category, minPrice, maxPrice} = req.query;
        // buidling mongoDB filter 
        const filter = {};

        // caterogy filter
        if(category){
            filter.category = {
                $regex:escapeRegex(category.trim()),
                $options: 'i'
            };
        }
        // price filter
        if(minPrice !== undefined || maxPrice !== undefined){
            filter.price = {};

            if(minPrice !==undefined){
                filter.price.$gte = Number(minPrice);
            }
            
            if(maxPrice !== undefined){
                filter.price.$lte = Number(maxPrice);
            }

            if(
                Object.values(filter.price).some(
                    value =>
                        !Number.isFinite(value) || value < 0
                )
            ){
                return res.status(400).json({
                    success: false,
                    message: "Invalid price range"
                });
            }
            if(
                minPrice !== undefined &&
                maxPrice !== undefined &&
                Number(minPrice) > Number(maxPrice)
            ){
                return res.status(400).json({
                    success: false,
                    message: 'Minimum price cannot exceed maximum price'
                });
            }
        }
        const products = await 
        Product.find(filter);
        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    }catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};