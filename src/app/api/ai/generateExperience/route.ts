import { generateAIContent } from "@/lib/gemini";
import { generateExperienceDescription } from "@/types/ai.types";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: generateExperienceDescription = await req.json();

        const {experienceLevel, jobRole, techStack, years_of_experience } = body;

        if(!experienceLevel || !jobRole|| !techStack ||   years_of_experience === undefined ||
             years_of_experience === null ){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }

        const prompt = `
                You are an expert ATS Resume Writer and Technical Recruiter.

                Generate a professional, ATS-friendly work experience description based on the following details:

                Experience Level: ${experienceLevel}
                Job Role: ${jobRole}
                Years of Experience: ${years_of_experience}
                Technology Stack: ${techStack}

                Instructions:
                - Write a realistic work experience description suitable for a resume.
                - Tailor the content to the specified job role and experience level.
                - Reflect responsibilities and achievements appropriate for someone with ${years_of_experience} years of experience.
                - Naturally incorporate the provided technology stack throughout the description.
                - Use strong action verbs such as Developed, Designed, Implemented, Optimized, Integrated, Automated, Collaborated, Maintained, and Delivered.
                - Include ATS-friendly keywords relevant to the specified job role.
                - Highlight technical responsibilities, collaboration, problem-solving, system design, API development, database management, testing, deployment, performance optimization, debugging, or other relevant tasks.
                - Mention measurable achievements only if they are realistic. Do not invent unrealistic numbers or exaggerated claims.
                - Write in first-person neutral resume style without using personal pronouns like "I", "my", or "me".
                - Do not include the company name, dates, location, project names, headings, bullet points, JSON, Markdown, or code blocks.
                - The output should be between 80 and 120 words.
                - Response should be in points

                Return ONLY the work experience description as plain text.
            `;

        const result= await generateAIContent(prompt)

        

        const experienceDescription = result

        return NextResponse.json<apiResponse>({

            success: true,
            message: "Experience Description Created Successfully",
            data: {
               experienceDescription
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in creating experienceDescription"
        },{status: 500})

    }
}