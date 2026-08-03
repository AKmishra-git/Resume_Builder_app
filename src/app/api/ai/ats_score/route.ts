import { generateAIContent } from "@/lib/gemini";

import { apiResponse } from "@/types/api.types";
import { resumeTextBody } from "@/types/resume.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: resumeTextBody = await req.json();

        const {resumeContent} = body;

        if(!resumeContent){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }



        const prompt = `
        You are an expert ATS Resume Reviewer, Technical Recruiter, and Career Coach.

        Analyze the following resume text and evaluate how well it would perform in a modern Applicant Tracking System (ATS).

        Resume Text:
        ${resumeContent}

        Instructions:
        - Analyze the resume as a whole.
        - Evaluate it based on:
        - ATS keyword optimization
        - Resume formatting (text only)
        - Work experience
        - Projects
        - Skills
        - Education
        - Grammar and readability
        - Action verbs
        - Quantifiable achievements
        - Overall impact
        - Assign an ATS score between 0 and 100.
        - Be objective and realistic.
        - Do NOT inflate the score.
        - Do NOT invent information that is not present in the resume.
        - If a section is missing, mention it as a weakness.
        - Give clear, actionable suggestions that can genuinely improve the ATS score.

        Return ONLY valid JSON.
        Do not use Markdown or code fences.

        The JSON must exactly follow this schema:

        {
        "atsScore": 0,
        "summary": "",
        "strengths": [
            "",
            ""
        ],
        "weaknesses": [
            "",
            ""
        ],
        "suggestions": [
            "",
            "",
            ""
        ],
        "sectionScores": {
            "Contact Information": 0,
            "Professional Summary": 0,
            "Skills": 0,
            "Work Experience": 0,
            "Projects": 0,
            "Education": 0,
            "ATS Keywords": 0,
            "Grammar & Readability": 0
        }
        }

        Rules:
        - Every score must be between 0 and 100.
        - The overall ATS score should reasonably reflect the section scores.
        - Suggestions must be specific and actionable.
        - Return ONLY the JSON object.
        `;     
            
        const result:any = await generateAIContent(prompt)

        const atsAnalysis = JSON.parse(result);

        return NextResponse.json<apiResponse>({

            success: true,
            message: "ATS Analysis Completed Successfully",
            data: {
               atsAnalysis
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in analyzing ATS compatibility"
        },{status: 500})

    }
}