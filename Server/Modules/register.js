const mongoose = require('mongoose');

const registerSchema =
     new mongoose.Schema({
        username: {
            type: String,
            required: true,
            
        },
        email: {
            type: String,
            required: true,
            unique:true
        },
        password: {
            type:String,
            required:true
        },
        profilepic:{
            type:String
        },
        address:{
            street:{
                type:String
            },
            village_town:{
                type:String
            },
            city:{
                type:String
            },
            State:{
                type:String
            }
        },
        phone:{
            type:String
        }
    },{timestamps:true});

const User=mongoose.model("User",registerSchema);

module.exports=User;
