const {setUser,getUser}=require('../Services/auth');

function authMiddleware(req,res,next){

    const userId=req.cookies?.sessionID;

    if(!userId){
        return res.status(403).json({
            success:false,
            message:"Login first to perform such action"
        })
    };

    console.log(userId)
    const user=getUser(userId);
    console.log(user)

    if(!user){
        return res.status(401).json({
            success:false,
            message:"Login again"
        })
    }
    req.user=user;
    next();


}
module.exports={authMiddleware};