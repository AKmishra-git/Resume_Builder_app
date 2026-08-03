import { generateAIContent } from "@/lib/gemini";
import { generateProjects } from "@/types/ai.types";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: generateProjects = await req.json();

        const {experienceLevel, desiredrole, techStack} = body;

        if(!experienceLevel || !desiredrole || !techStack){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }

        const prompt = `
            You are an expert ATS Resume Writer and Technical Recruiter.

            Generate an ATS-friendly project description based on the following details:

            Experience Level: ${experienceLevel}
            Desired Role: ${desiredrole}
            Technology Stack: ${techStack}

            Instructions:
            - Write a professional project description suitable for a resume.
            - The description should be 120–180 words.
            - Tailor the project to the desired role and experience level.
            - Naturally incorporate the provided technology stack.
            - Use strong action verbs such as Developed, Built, Designed, Implemented, Optimized, and Integrated.
            - Include ATS-friendly keywords relevant to the role.
            - Focus on technical implementation, architecture, APIs, authentication, database design, deployment, performance, or other relevant aspects.
            - Do not invent unrealistic metrics or achievements.
            - Do not include a project title.
            - Response should be in maximum 4 bullet points.
            

            
        `;

        const result= await generateAIContent(prompt)

        

        const projectDescription = result

        return NextResponse.json<apiResponse>({

            success: true,
            message: "Skills Created Successfully",
            data: {
               projectDescription
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in creating projectDescription"
        },{status: 500})

    }
}