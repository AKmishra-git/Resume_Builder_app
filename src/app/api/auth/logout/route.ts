import { NextRequest, NextResponse } from "next/server";
import { apiResponse } from "@/types/api.types";

export async function POST(req: NextRequest) {

    try {

        let response = NextResponse.json<apiResponse>({
            success: true,
            message: "Logged out successfully"
        }, {
            status: 200
        });

        response.cookies.set("token", "", {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 0
        });

        return response;

    } catch (error) {

        console.log("Error while logging out", error);
        return NextResponse.json<apiResponse>({
            success: false,
            message: "Something went wrong"
        }, { status: 400 })

    }
}