import mongoose from "mongoose";

export const connectToDB = async() =>{
    try{

        let URI = process.env.MONGO_URI;


        await mongoose.connect(URI!);

        console.log("Connected to database successfully");

    }catch(error){
        console.log("Error while connecting to database",error);
    }
}

