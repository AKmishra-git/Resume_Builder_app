import { connectToDB } from "@/lib/database";
import { getCurrentUser } from "@/lib/getCurrentToken";
import resumeModel from "@/models/resume.model";
import { apiResponse } from "@/types/api.types";
import { NextResponse, NextRequest } from "next/server";



export async function GET(req: NextRequest, {params}: {params: Promise<{resumeId: string}>}){

    try {

        await connectToDB();

        const user = await getCurrentUser()
        const {resumeId} = await params;

        const resume = await resumeModel.findOne({
            _id: resumeId,
            user_id: user
        })

        if(!resume){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "Resume not fetched "
            },{status: 404})
        }

        return NextResponse.json<apiResponse>({
            success:true,
            message: "resume fetched successfully",
            data: {
                resume
            }
        }, {status:201})


        
    } catch (error) {

        console.log("Something went wrong", error);
        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in getting resume"
        },{status: 500})

        
    }

    

}

export async function PATCH(req: NextRequest, {params}: {params: Promise<{resumeId: string}>}){

     try {

        await connectToDB();

        const user = await getCurrentUser()
        const body = await req.json()
        const {resumeId} = await params;

        const updatedResume = await resumeModel.findOneAndUpdate({
            _id: resumeId,
            user_id: user
        }, {
            $set: body

        }, {
            new: true,
            runValidators: true
        })
        if(!updatedResume){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "failed to update"
            },{status: 400})
        }

        return NextResponse.json<apiResponse>({
            success:true,
            message: "resume updated successfully",
            data: {
                updatedResume
            }
        }, {status:201})


        
    } catch (error) {

        console.log("Something went wrong", error);
        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in updating resume"
        },{status: 500})

        
    }

}

export async function DELETE(req: NextRequest, {params}: {params: Promise<{resumeId: string}>}){

    try {

        await connectToDB();

        const user = await getCurrentUser();

        if(!user){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "User Not found"
            },{status: 404})
        }

        const {resumeId} = await params

        const deletedResume = await resumeModel.findOneAndDelete({
            _id: resumeId,
            user_id: user

        })

        if(!deletedResume){
            return NextResponse.json<apiResponse>({
                success: false,
                message: "Resume Not Found"
            },{status: 404})
        }

        return NextResponse.json<apiResponse>({
            success: true,
            message: "Deleted SuccessFully"
        },{status: 200})
        
    } catch (error) {

        console.log("Error in deleting resume", error)

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Something went wrong"
        },{status: 500})
        
    }

}