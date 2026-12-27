const mongoose = require("mongoose")

const notificationSchema = mongoose.Schema({
    message:{
        type:String,
        required:true
    },
    type:{
        type:String,
        enum: ["task","comment","project","workspace","file"],
        required:true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    isRead:{
        type:Boolean,
        default:false
    },
    relatedEntity:{
        type:mongoose.Schema.Types.ObjectId,
        required:true
    }
},{
    timestamps:true
})

module.exports=mongoose.model("Notification",notificationSchema)