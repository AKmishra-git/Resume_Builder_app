import { generateAIContent } from "@/lib/gemini";
import { improveContent } from "@/types/ai.types";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: improveContent = await req.json();

        const {content} = body;

        if(!content){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }

    

            const prompt = `
            You are an expert ATS Resume Writer and Technical Recruiter.

            Improve the following resume content while preserving its original meaning and intent.

            Resume Content:
            ${content}

            Instructions:
            - Rewrite the content to make it ATS-friendly and professionally written.
            - Use strong action verbs such as Developed, Designed, Implemented, Optimized, Integrated, Automated, Collaborated, Led, and Delivered where appropriate.
            - Improve grammar, clarity, readability, and sentence structure.
            - Naturally incorporate relevant ATS keywords without keyword stuffing.
            - Make the content concise, impactful, and achievement-oriented.
            - Preserve all factual information. Do not invent new technologies, projects, companies, metrics, or achievements.
            - If measurable results are already present, present them more effectively.
            - Do not add headings, bullet points, Markdown, JSON, code blocks, or explanations.
            - Return ONLY the improved content as plain text.

            Return ONLY the improved ATS-friendly content.
            `;        
            
        const result = await generateAIContent(prompt)

        const improvedContent = result;

        return NextResponse.json<apiResponse>({

            success: true,
            message: "Content Improved Successfully",
            data: {
                improvedContent
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in improving content"
        },{status: 500})

    }
}