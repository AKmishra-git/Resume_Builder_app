import { NextRequest, NextResponse } from "next/server";
import {connectToDB} from "@/lib/database";
import { registerBody } from "@/types/user.types";
import { apiResponse } from "@/types/api.types";
import userModel from "@/models/User.model";
import { generateToken } from "@/lib/jwt";


export async function POST(req: NextRequest) {

    await connectToDB();

    try{

        let body: registerBody = await req.json();

        let {name,email,password,mobile} = body;

        if(!name || !email || !password){
            return NextResponse.json<apiResponse>({
                message: "Name, email and password are required",
                success: true
                
                
            },{
                status: 400
            })
        }


        let isUserExists = await userModel.findOne({email});

        if(isUserExists){
            return NextResponse.json<apiResponse>({
                message: "User already exists",
                success: false
            },{
                status: 409
            })
        }


        let newUser = await userModel.create({
            name, email, password, mobile
        })

        let token  = generateToken({userId: newUser._id.toString()})

        let response = NextResponse.json<apiResponse>({
            success: true,
            message: "User Registered successfully",

            data:{
                user:{
                    _id : newUser._id,
                    name: newUser.name,
                    email: newUser.email
                    
                }
            }
        },{status: 201})

        response.cookies.set("token", token, {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 60*60*1000,
            secure: process.env.NODE_ENV === "production"
        })


        return response;
        





    }catch(error){

        console.log("Error while registering user",error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong",
            error

        }, {status:400})
    }

}