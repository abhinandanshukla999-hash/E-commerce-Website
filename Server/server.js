const express=require('express');
const {connectDb}=require('./Config/db');
const {router}=require('./Routes/router')
const cors=require('cors');
require('dotenv').config();
const {}=require('cookie-parser');
const cookieParser = require('cookie-parser');
 

connectDb();
 

const app=express();
//middlewares
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));
app.use(express.urlencoded({extended:true}))
app.use(express.json());
app.use(cookieParser())

app.use('/',router);
app.get('/user',(req,res)=>{
    res.json({
        message:"Server is running on the backend"
    })
})

app.listen(8000,()=>{
    console.log(`Server is running on http://localhost:${process.env.PORT ||8000}`)
})