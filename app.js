const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const db = require("./utils/db_connection");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const charityRoutes=require("./routes/charityRoutes");
const donationRoutes = require("./routes/donationRoutes");
const path=require("path");

//all models
require("./models");
// Middlewares
app.use(cors());
app.use(express.json());

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/charities", charityRoutes);
app.use("/api/donations", donationRoutes);

//remove jab s3 use karo
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//fontend static 
app.use(express.static(path.join(__dirname, "Frontend")));

//app.use();
db.sync()
.then((res)=>{
        app.listen(process.env.PORT || 4000,()=>{
           console.log(`server running port ${process.env.PORT || 4000}`);
})
}).catch((err)=>{
        console.log(err);
});
module.exports = app;