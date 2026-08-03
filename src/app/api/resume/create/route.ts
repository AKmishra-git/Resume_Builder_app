import { connectToDB } from "@/lib/database";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/getCurrentToken"
import resumeModel from "@/models/resume.model";
import { apiResponse } from "@/types/api.types";

export async function POST(req: NextRequest){

    try{

        await connectToDB()

        const userId = await getCurrentUser();

        let newResume = await resumeModel.create({
            user_id: userId,
            title: "",
            summary: "",
            personalInfo: {},
            workExperience: [],
            projects: [],
            education : [],
            skills: [],
            certifications: []
           




        })

        return NextResponse.json<apiResponse>({
            success: true,
            message: "Resume created Successfully",

            data: {
                resume: newResume
            }

        },{
            status: 201
        })
    }catch(error){

        console.log("Error in creating resume", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: 'Something went wrong'
        }, {status: 500})


    }
}