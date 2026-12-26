const {setUser,getUser}=require('../Services/auth');

function restrictBuy(req,res,next){

    const userId=req.cookie?.uid;

    if(!userId){
        return res.status(403).json({
            success:false,
            message:"Login first to perform such action"
        })
    };

    
    const user=getUser(userId)

    if(!user){
        return res.status(403).json({
            success:false,
            message:"Login again"
        })
    }
    req.user=user;
    next();


}
module.exports={restrictBuy};