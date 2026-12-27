const mongoose = require("mongoose")

const projectSchema = mongoose.Schema({
    name:{
        type:String,
        minLength:3,
        maxLength:50,
        required:true
    },
    description:{
        type:String
    },
    workspace:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workspace",
        required:true
    },
    owner:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required:true
    }
},{
    timestamps:true
})

projectSchema.index({ workspace: 1 });
module.exports=mongoose.model("Project",projectSchema)