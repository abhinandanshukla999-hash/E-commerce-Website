const express=require('express');

const router=express.Router();
const {login,registerUser}=require('../Controllers/register');

router.post('/register',registerUser);
router.post('/login',login);

module.exports={router};
