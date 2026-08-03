import { generateAIContent } from "@/lib/gemini";
import { generateSummary } from "@/types/ai.types";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest){

    try{

        const body: generateSummary = await req.json();

        const {experienceLevel, skills, desiredrole} = body;

        if(!experienceLevel || !skills || !desiredrole){

            return NextResponse.json<apiResponse>({
                success: false,
                message: "Details not fulfilled",
                
            },{
                status: 400
            })
        }

      const prompt = `
            You are an expert resume writer and career coach specializing in ATS (Applicant Tracking System) optimization.

            Write a professional resume summary (3-4 sentences, 50-80 words) for a candidate with the following profile:

            - Desired Role: ${desiredrole}
            - Key Skills: ${skills}
            - Experience Level: ${experienceLevel} (one of: fresher, midlevel, senior)

            Experience-level-specific guidance:

            If "fresher":
            - Emphasize educational background, internships, academic/personal projects, and certifications
            - Focus on potential and eagerness to learn rather than years of experience
            - Use phrases like "aspiring", "trained in", "hands-on exposure to" — avoid "proven track record" or "years of expertise"
            - If including achievements, reference project outcomes, academic scores, or internship contributions

            If "midlevel":
            - Emphasize hands-on technical expertise, ownership of features/projects, and cross-functional collaboration
            - Use phrases like "proven experience in", "delivered", "contributed to", "collaborated with cross-functional teams"
            - Include at least one quantifiable achievement placeholder (e.g., "[X%] improvement", "[X] projects delivered")

            If "senior":
            - Emphasize leadership, strategic decision-making, mentorship, and business impact
            - Use phrases like "spearheaded", "led cross-functional teams of [X]", "drove strategic initiatives", "mentored"
            - Include 1-2 quantifiable business-impact placeholders (e.g., "[X%] cost reduction", "[$X]M revenue impact", "team of [X]")

            General requirements:
            - Open with a strong professional identity statement suited to the experience level above
            - Naturally incorporate the exact skill keywords provided, since ATS systems scan for literal keyword matches — do not paraphrase or replace them with synonyms
            - Avoid personal pronouns (I, me, my)
            - Avoid generic filler phrases like "hardworking team player" or "passionate about..."
            - Use active, industry-standard language over flowery adjectives

            Output format:
            Return ONLY the resume summary text as a single paragraph. No headers, no bullet points, no explanations, no markdown formatting, and no quotation marks around the output.
        `;

        const result = await generateAIContent(prompt)

        const summary = result;

        return NextResponse.json<apiResponse>({

            success: true,
            message: "Summary Created Successfully",
            data: {
                summary
            }
        },{
            status: 201
        })

    }catch(error){

        console.log("Something went wrong", error);

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error in creating summary"
        },{status: 500})

    }
}