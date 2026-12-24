const express=require('express');

const PORT=8000;
const app=express();

app.get('/',(req,res)=>{
    res.end('<h1>Hello this side Abhinandan Shukla</h1><p>A simple paragraph to perform the tasks</p>');
})

app.listen(PORT,()=>{
    console.log(`Server is running on http://localhost:${PORT}`)
})