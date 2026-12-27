const express=require('express');
const router=express.Router();
const {login,registerUser}=require('../Controllers/register');
const {addToCart,getCart}=require('../Controllers/cart');


router.post('/register',registerUser);
router.post('/login',login);
router.post('/user/addToCart',addToCart);
router.get('/user/getCart',getCart);

module.exports={router};
