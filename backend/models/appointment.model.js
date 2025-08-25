import mongoose from "mongoose";
const appointmentSchema = new mongoose.Schema({
    professor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    student:{

        type:mongoose.Schema.Types.ObjectId,
        ref:"user"

    },
    time:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:["available","booked","cancelled"],
        default:"available"
    }
});

const appointment = mongoose.model("appointment",appointmentSchema);

export default appointment;