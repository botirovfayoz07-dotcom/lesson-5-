const { default: mongoose } = require("mongoose");

async function dbCOnnection(){
    try{
        await mongoose.connect(process.env.dbUri)
    }catch(err){
        console.log(`DB connection error ${err.message}`);
        throw new Error(`DB connection error ${err.message}`)
    }
}

module.exports = dbCOnnection;