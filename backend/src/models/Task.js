const mongoose = require("mongoose")

const taskSchema = mongoose.Schema({
    title:{
        type:String,
        minLength:3,
        maxLength:50,
        required:true
    },
    description:{
        type:String
    },
    status:{
        type:String,
        enum: ["todo","in-progress","completed"],
        required:true
    },
    priority:{
        type:String,
        enum:["low","medium","high"],
        default: "medium",
        required:true
    },
    project:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required:true
    }
},{
    timestamps:true
})
taskSchema.index({ project: 1, createdAt: -1 });

module.exports=mongoose.model("Task",taskSchema)