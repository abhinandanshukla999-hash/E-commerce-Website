const express=require('express');
const {connectDb}=require('./Config/db');
const {router}=require('./Routes/router')
const cors=require('cors');


const PORT=8000;
connectDb();
const app=express();

app.use(cors());
app.use(express.urlencoded({extended:true}))
app.use(express.json());

app.use('/',router);

app.listen(PORT,()=>{
    console.log(`Server is running on http://localhost:${PORT}`)
})