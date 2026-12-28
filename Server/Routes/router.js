const express=require('express');
const router=express.Router();
const {login,registerUser}=require('../Controllers/register');
 const {authMiddleware}=require('../Middlewares/auth')
const {addToCart,getCart,updateCart,removeFromCart}=require('../Controllers/cart')


router.post('/register',registerUser);
router.post('/login',login);
 
router.get('/user/getCart',authMiddleware,getCart);
router.delete('/user/remove:productId',authMiddleware,removeFromCart);
router.put('/user/update/:productId',authMiddleware,updateCart);
router.post('/user/addProduct',authMiddleware,addToCart);


module.exports={router};
