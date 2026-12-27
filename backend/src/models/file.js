const mongoose = require("mongoose")

const fileSchema = mongoose.Schema({
    filename:{
        type:String,
        required:true
    },
    originalName:{
        type:String,
        required:true
    },
    path:{
        type:String,
        required:true
    },
    size:{
        type:Number,
        required:true
    },
    mimeType:{
        type:String,
        required:true
    },
    uploadedBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required:true
    },
    project:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required:true
    },
    task:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Task"
    }
},{
    timestamps:true
})

fileSchema.index({ project: 1, createdAt: -1 });
module.exports=mongoose.model("File",fileSchema)