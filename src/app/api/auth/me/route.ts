import { connectToDB } from "@/lib/database";
import { getCurrentUser } from "@/lib/getCurrentToken";
import userModel from "@/models/User.model";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest){

    try {

        await connectToDB();

        const userId = await getCurrentUser();

        const user = await userModel.findById(userId).select("-password");

        if(!user){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "No user found"
            }, {status: 404})
        }

        

        return NextResponse.json<apiResponse>({
            success: true,
            message: "Profile fetched successfully",
            data: {
                user:{
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    mobile: user.mobile

                }
            }
        })


        
    } catch (error) {
        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in fetching th profile"
        },{status: 500})
        
    }
}