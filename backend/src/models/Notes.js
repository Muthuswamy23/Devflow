const mongoose = require("mongoose")

const noteSchema = mongoose.Schema({
    title:{
        type:String,
        minLength:3,
        maxLength:50,
        required:true
    },
    content:{
        type:String
    },
    project:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required:true
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required:true
    }
},{
    timestamps:true
})

noteSchema.index({ project: 1, createdAt: -1 });
module.exports=mongoose.model("Note",noteSchema)