const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/UniCart')
        .then(() => console.log('DB connection successfull.'));
    }
    catch (error) {
        console.log('Something error occured ', error)
    }

}

module.exports = { connectDb };