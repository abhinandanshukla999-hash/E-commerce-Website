const map=new Map();

function setUser(id,user){
    map.set(id,user);

}
function getUser(id){
    return map.get(id);

}
module.exports={setUser,getUser};

// const { redis } = require("./redis");

// async function setUser(id, user) {
//     await redis.set(
//         `session:${id}`,
//         JSON.stringify({
//             userId: user._id.toString()
//         }),
//         { EX: 60 * 60 * 24 }
//     );
// }

// async function getUser(id) {
//     const data = await redis.get(`session:${id}`);

//     return data ? JSON.parse(data) : null;
// }

// module.exports = { setUser, getUser };
