const { configDotenv } = require('dotenv');
const mongoose = require('mongoose');
require('dotenv').config();

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.DB_URL)
        .then(() => console.log('DB connection successfull.'));
    }
    catch (error) {
        console.log('Something error occured ', error)
    }

}

module.exports = { connectDb };