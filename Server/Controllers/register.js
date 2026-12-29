const User = require('../Modules/register');
const bcrypt = require('bcrypt');
const { setUser } = require('../Services/auth')
const { v4: uuid } = require('uuid');

//register a new user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are mandatory"
            })
        }

        const existingUser = await User.findOne({ email: email });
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

        const sessionId = uuid();
        setUser(sessionId, user);
        console.log(user)

        res.cookie("sessionID", sessionId);

        if (user) {
            return res.status(201).json({
                success: true,
                message: "User Registered Successfully",
                user
            })
        }
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
            error: error
        })
    }


}

// login an existing user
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

        const ismatch = await bcrypt.compare(password, user.password)
        if (!ismatch) {
            return res.status(403).json({
                success: false,
                message: "Email or password is wrong"
            })
        }
        const sessionId = uuid();
        setUser(sessionId, user);
        console.log(user)

        res.cookie("sessionID", sessionId);

        console.log(sessionId);

        return res.status(200).json({
            success: true,
            message: "Login Successfull",
            name: user.name,
            email: user.email
        })
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        })
    }

}


// delete user 
const deleteUser = async (req, res) => {
    try {
        const userId = req.user._id;

        if (!userId) {
            return res.status(404).json({
                success: false,
                message: "UserId is not valid"
            })
        }

        const user = await User.deleteOne({_id: userId });

        return res.status(200).json({
            success: true,
            messsage: "User deleted successfully"
        })
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}



// update user
const updateUser = async (req, res) => {
    try {
        const user = req.user._id;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            })
        }

        const userdata = await User.findOne({ user });
        if (!userdata) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            })
        }
        const { name, email, img, dob, address } = req.body;

        const data = await userdata.updateMany({
            username: name,
            email: email,
            profilepic: img,
            address: {
                street: address.street,
                village_town: address.village_town,
                city: address.city,
                state: address.state
            },
            dob: dob
        })
        if (data) {
            return res.status(201).json({
                success: true,
                message: "Data updated successfully"
            })
        }
        else {
            return res.status(400).json({
                success: false,
                message: "Something went wrong"
            })
        }
    }
    catch(error){
        return res.status(500).json({
            success:false,
            message:"Internal server error"
        })
    }
}


module.exports = { login, registerUser,updateUser,deleteUser };