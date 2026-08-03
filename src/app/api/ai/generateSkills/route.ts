import { generateAIContent } from "@/lib/gemini";
import { generateSkills } from "@/types/ai.types";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: generateSkills = await req.json();

        const {experienceLevel, desiredrole} = body;

        if(!experienceLevel || !desiredrole){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }

        const prompt = `
          You are an expert Technical Recruiter and ATS Resume Writer.

            Generate an ATS-friendly "Skills" section for a resume based on the following details:

            Experience Level: ${experienceLevel}
            Desired Role: ${desiredrole}

            Instructions:
            - Generate only technical skills that are relevant to the desired role.
            - Tailor the skills according to the candidate's experience level.
            - Organize the skills into these categories:
            1. Programming Languages
            2. Frameworks & Libraries
            3. Databases
            4. Tools & Platforms
            5. Cloud & DevOps
            6. Core Concepts
            - Include 4–8 highly relevant skills in each category.
            - Do not include soft skills.
            - Do not include explanations, descriptions, ratings, or proficiency levels.
            - Do not include technologies that are unrelated to the role.
            - Avoid duplicate skills.
            - If a category is not applicable, return an empty array.

            Return ONLY a valid JSON object.
            Do NOT wrap the JSON inside a string.
            Do NOT use markdown or code fences.
            Do NOT include any text before or after the JSON.

            The JSON must exactly match this schema:

            {
            "skills": [
                {
                "category": "Programming Languages",
                "items": []
                },
                {
                "category": "Frameworks & Libraries",
                "items": []
                },
                {
                "category": "Databases",
                "items": []
                },
                {
                "category": "Tools & Platforms",
                "items": []
                },
                {
                "category": "Cloud & DevOps",
                "items": []
                },
                {
                "category": "Core Concepts",
                "items": []
                }
            ]
            }
        `;

        const result:any = await generateAIContent(prompt)

        

        const skills = JSON.parse(result);

        return NextResponse.json<apiResponse>({

            success: true,
            message: "Skills Created Successfully",
            data: {
               skills
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in creating Skills"
        },{status: 500})

    }
}