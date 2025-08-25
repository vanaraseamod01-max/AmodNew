import express from "express";
import dotenv from "dotenv"
import { connectDB } from "./config/db.js";
import User from "./models/user.model.js";
import  Appointment  from "./models/appointment.model.js";


dotenv.config();
const app=express();
app.use(express.json());


console.log(process.env.MONGO_URI);


app.post("/api/register",async(req,res)=>{
    const {name,email,password,role}=req.body
    if(!name || !email || !password ){
        return res.status(400).json({ success:false , message:"plz fill all of the fields"})
    }

    
    //res.status(400).json({ success: false, message: "Please fill all fields "});

    try {
        const newUser= new User({name,email,password,role})
        await newUser.save();
        res.status(201).json({ success: true, data: newUser }); 
        
    } catch (error) {
        console.error("error in creating user ",error.message)
        res.status(400).json({success:false,message:"user already exists"})
        
    }

})

app.post("/api/login",async(req,res)=>{

    const{email,password}=req.body;

    if(!email || !password){
        return res.status(400).json({success:false,message:"email and password fields are empty and they are compulsary"})
    }

    try {

        const user=await User.findOne({email});

        if(!user){
            return res.status(400).json({status:false,message:"user not found"})
        }

        const isMatch= await user.matchPassword(password)
        if(!isMatch){
            return res.status(400).json({success:false,message:"invalid credentials"})
        }
         res.status(200).json({
            success:true,
            message:"login sucess",
            data:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })
        
    } catch (error) {
        console.error("server error",error.message)
        return res.status(500).json({success:false,message:"server error"})
        
    }




  
})
/*
app.post("/api/appointment",async (req,res)=>{
    const{professorId,studentId,timeSlot}=req.body;

    if(!professorId || !studentId,!timeSlot){
        return res.status(400).json({success:false,message:"please fill all of the fields"})
    }

    try {

        const professor=await User.findById(professorId)
        if(!professor || professor.role!=="professor"){
            return res.status(400).json({success:false,message:"invalid professor"})
        }

        const student=await User.findById(studentId)
        if(!student || student.role!=="student"){
            return res.status(400).json({success:false,message:"invalid student"})
        }

        const exist=await Appointment.findOne({professor:professorId,time:timeSlot,status:"booked"})
        
        if(exist){
            return res.status(400).json({success:false,message:"appointment already exist book another slot"})
        }

        const appointment=new Appointment({professor:professorId,student:studentId,time:timeSlot})

        await appointment.save();
        res.status(201).json({success:true,data:appointment})
    } catch (error) {

        console.error(error)
        res.status(500).json({success:false,message:"server error"})
        
    }
})
*/

app.post("/api/slots", async (req, res) => {
  const { professorId, timeSlot } = req.body;

  if (!professorId || !timeSlot) {
    return res.status(400).json({ success: false, message: "ProfessorId and timeSlot required" });
  }

  try {
    const professor = await User.findById(professorId);
    if (!professor || professor.role !== "professor") {
      return res.status(400).json({ success: false, message: "Invalid professor" });
    }

    const exist = await Appointment.findOne({ professor: professorId, time: timeSlot });
    if (exist) {
      return res
        .status(400)
        .json({ success: false, message: "Slot already exists" });
    }

    const slot = new Appointment({
      professor: professorId,
      time: timeSlot,
      status: "available",
    });

    await slot.save();
    res.status(201).json({ success: true, data: slot });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.get("/api/slots/:professorId", async (req, res) => {
  try {
    const slots = await Appointment.find({
      professor: req.params.professorId,
      status: "available",
    });

    res.json({ success: true, data: slots });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});//to view available slots

app.post("/api/appointment", async (req, res) => {
  const { professorId, studentId, timeSlot } = req.body;

  if (!professorId || !studentId || !timeSlot) {
    return res
      .status(400)
      .json({ success: false, message: "Please fill all fields" });//student makes appointment
  }

  try {
    const professor = await User.findById(professorId);
    if (!professor || professor.role !== "professor") {
      return res.status(400).json({ success: false, message: "Invalid professor" });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== "student") {
      return res.status(400).json({ success: false, message: "Invalid student" });
    }

    const exist = await Appointment.findOne({
      professor: professorId,
      time: timeSlot,
      status: "booked",
    });

    if (exist) {
      return res.status(400).json({
        success: false,
        message: "Appointment already booked. Choose another slot.",
      });
    }

    
    let appointment = await Appointment.findOne({
      professor: professorId,
      time: timeSlot,
      status: "available",
    });

    if (!appointment) {
      appointment = new Appointment({
        professor: professorId,
        student: studentId,
        time: timeSlot,
        status: "booked",
      });
    } else {
      appointment.student = studentId;
      appointment.status = "booked";
    }

    await appointment.save();
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});



app.delete("/api/appointments/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.json({
      success: true,
      message: "Appointment cancelled",
      data: appointment,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});//student lancels his/her appointment

app.get("/api/appointments/student/:studentId", async (req, res) => {
  try {
    const appointments = await Appointment.find({
      student: req.params.studentId,
      status: "booked",
    }).populate("professor", "name email");

    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

app.listen(5000, () => {
  connectDB();
  console.log("Server started at http://localhost:5000 🚀");
});//student views her own appointment



//password for mongoose - 1Vq3IzozsVociAIo