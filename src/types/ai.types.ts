export interface generateSummary{

    experienceLevel : string,
    skills: string[],
    desiredrole: string,


}

export interface generateSkills{

    experienceLevel: string,
    desiredrole: string

}

export interface generateProjects{

    experienceLevel: string,
    desiredrole: string,
    techStack: string[]
}

export interface generateExperienceDescription{


    experienceLevel: string,
    years_of_experience: string,
    techStack: string[],
    jobRole: string
}

export interface improveContent{

    content: string
}
