import mongoose from "mongoose";
import { tryCast } from "typescript/unstable/ast";

export const connectDB  = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI as string)
        console.log("MongoDB connected successfully")
    } catch (error) {
         console.log("MongoDB connection error:", error)
         process.exit(1)
    }
}