import { connectToDB } from "@/lib/database";
import { getCurrentUser } from "@/lib/getCurrentToken";
import resumeModel from "@/models/resume.model";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {

    try {

        await connectToDB();

        const userId = await getCurrentUser();

        const resumes = await resumeModel
            .find({ user_id: userId })
            .sort({ updatedAt: -1 });

        return NextResponse.json<apiResponse>({
            success: true,
            message: "Resumes fetched successfully",
            data: {
                resumes
            }
        }, { status: 200 })

    } catch (error) {

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in fetching resumes"
        }, { status: 500 })

    }
}