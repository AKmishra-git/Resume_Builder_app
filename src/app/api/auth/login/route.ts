import { NextRequest, NextResponse } from "next/server";
import {connectToDB} from "@/lib/database"
import { loginBody } from "@/types/user.types";
import { apiResponse } from "@/types/api.types";
import userModel from "@/models/User.model";
import { generateToken } from "@/lib/jwt";

export async function POST(req: NextRequest){

    try{

        await connectToDB();

        let body: loginBody = await req.json();

        let {email, password} = body;


        if(!email||!password){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "all fields are required"
            },{
                status: 400
            })
        }

     let isUserExists = await userModel.findOne({
            email: { $regex: `^${email.trim()}$`, $options: "i" }
        });

        if(!isUserExists){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "User not found"
            },{
                status: 404
            })

        }

        let matchPassword =  isUserExists.comparePassword(password);

        if(!matchPassword){
            return NextResponse.json<apiResponse>({
                success:false,
                message: "password not matched"
            },{
                status: 401
            })
        }

        let token = generateToken({userId: isUserExists._id.toString()});

        let response = NextResponse.json<apiResponse>({

            success: true,
            message: "Logged in successfully",

            data:{
                user:{
                    _id: isUserExists._id,
                    name: isUserExists.name,
                    email: isUserExists.email

                }
            }
        },{
            status: 201
        })

   


        response.cookies.set("token", token,{
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 60*60*1000,
           secure: process.env.NODE_ENV === "production",

        })

         return response


    }catch(error){

        console.log("Something went wrong", error);

         return NextResponse.json({
                    success: false,
                    message: "Something went wrong",
                    error
        
        }, {status:400})

    }
}