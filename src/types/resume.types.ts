import { Types } from "mongoose";

export interface IpersonalInfo{

    fullname: string;
    email: string;
    mobile: string;
    linkedIn:string;
    github: string;
    location:string;
    portfolio:string;
}


export interface IworkExperience{

    company: string;
    position:string;
    startDate:string;
    endDate:string;
    description:string;
}


export interface Iprojects{

    projectname: string;
    description: string;
    githubUrl: string;
    liveUrl: string;
    techStack: string[];
}


export interface Ieducation{

    institutename: string;
    degree: string;
    startDate: string;
    endDate: string
}

export interface Iskillcategory{
    category: string;
    items: string[];
}

export interface IResume{
    _id?: string;
    user_id: Types.ObjectId;
    title: string;
    summary:string;
    personalInfo: IpersonalInfo;
    workExperience?: IworkExperience[];
    projects: Iprojects[];
    education: Ieducation[];
    certifications?: string[];
    skills:Iskillcategory[];
   

}

export interface resumeTextBody{

    resumeContent: string;
}