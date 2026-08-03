import { connectToDB } from "@/lib/database";
import { getCurrentUser } from "@/lib/getCurrentToken";
import userModel from "@/models/User.model";
import { apiResponse } from "@/types/api.types";
import { NextRequest, NextResponse } from "next/server";

interface updateProfileBody {
    name?: string;
    email?: string;
    mobile?: string;
}

export async function PATCH(req: NextRequest) {

    try {

        await connectToDB();

        const userId = await getCurrentUser();

        const body: updateProfileBody = await req.json();
        const { name, email, mobile } = body;

        // Only pass through fields that were actually provided, so a partial
        // update (e.g. just name) doesn't wipe out the others.
        const updates: updateProfileBody = {};
        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (mobile !== undefined) updates.mobile = mobile;

        if (Object.keys(updates).length === 0) {
            return NextResponse.json<apiResponse>({
                success: false,
                message: "No fields provided to update"
            }, { status: 400 })
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return NextResponse.json<apiResponse>({
                success: false,
                message: "User not found"
            }, { status: 404 })
        }

        return NextResponse.json<apiResponse>({
            success: true,
            message: "Profile updated successfully",
            data: {
                user: {
                    _id: updatedUser._id,
                    name: updatedUser.name,
                    email: updatedUser.email,
                    mobile: updatedUser.mobile
                }
            }
        }, { status: 200 })

    } catch (error: any) {

        console.log("Something went wrong", error);

        // Duplicate email (unique index) throws a Mongo error code 11000.
        if (error?.code === 11000) {
            return NextResponse.json<apiResponse>({
                success: false,
                message: "That email is already in use"
            }, { status: 409 })
        }

        return NextResponse.json<apiResponse>({
            success: false,
            message: "Error updating profile"
        }, { status: 500 })

    }
}