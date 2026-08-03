import mongoose from "mongoose";
import { IResume } from "@/types/resume.types";


const resumeSchema = new mongoose.Schema<IResume>({

    user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true

    },

    title:{
        type: String,
        default: ''
    },

    summary:{
        type: String,
        default: ''
    },

    personalInfo:{
        type:{

              fullname: String,
              email: String,
              mobile: String,
              linkedIn:String,
              github: String,
              location:String,
              portfolio:String,


        },

        default: {}
    },


    workExperience:{

        type:[
            {

                company: String,
                position: String,
                startDate: String,
                endDate: String,
                description: String



                

            }
        ],

        default: []
    },

    projects: {
        type: [

           {

            projectname: String,
            techStack: [String],
            githubUrl: String,
            liveUrl: String,
            description: String


           }

        ],

        default: []
    },

    education:{

        type: [

            {
                institutename: String,
                startDate: String,
                endDate: String,
                degree: String


            }
        ],

        default: []

    },

   skills: {
    type: [
        {
            category: String,
            items: [String]
        }
    ],
    default: []
   },
    certifications: {

        type: [String],
        default: []


    }



    

}, {
    timestamps: true
})


const resumeModel = mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
export default resumeModel;