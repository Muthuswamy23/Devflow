const mongoose = require("mongoose")

const workspaceSchema = mongoose.Schema({
    name:{
        type:String,
        minLength:3,
        maxLength:50,
        required:true
    },
    description:{
        type:String
    },
    owner:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    members: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      role: {
        type: String,
        enum: ["OWNER","MEMBER"],
        default:"MEMBER"
      }
    }
    ]
},{
    timestamps:true
})

workspaceSchema.index({ owner: 1 });
workspaceSchema.index({ "members.user": 1 });
module.exports=mongoose.model("Workspace",workspaceSchema)