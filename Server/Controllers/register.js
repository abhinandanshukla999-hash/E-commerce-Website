const User = require('../Modules/register');
const bcrypt = require('bcrypt');
const {setUser}=require('../Services/auth')
const {v4:uuid}=require('uuid');

const registerUser = async (req, res) => {
    try{
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "All fields are mandatory"
        })
    }

    const existingUser = await User.findOne({ email:email });
    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: "User alread exists"
        })
    }

    const hashPassword = await bcrypt.hash(password, 10);


    const user = new User({
        username: name,
        email: email,
        password: hashPassword
    })
    user.save();
    
    if (user) {
        return res.status(201).json({
            success: true,
            message: "User Registered Successfully",
            user
        })
    }}
    catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error",
            error:error
        })
    }


}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are mandatory"
            })
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(403).json({
                success: false,
                message: "Email does'nt exist"
            })
        }

        const ismatch =await bcrypt.compare(password, user.password)
        if (!ismatch) {
            return res.status(403).json({
                success: false,
                message: "Email or password is wrong"
            })
        }
        const sessionId=uuid();
        setUser(user,sessionId);

        res.cookie("sessionID",sessionId);



        return res.status(200).json({
            success: true,
            message: "Login Successfull",
            name:user.name,
            email:user.email
        })
    }
    catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal Server Error",
            error:error.message
        })
    }

}

module.exports = { login, registerUser };