const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const bcrypt = require("bcrypt");

// define the Schema (the structure of the article)
const authUserSchema = new Schema({
  profileImage: String,
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  customerInfo: [
    {
      firstName: { 
        type: String, 
        required: [true, "First name is required"], 
        trim: true,
        minLength: [2, "First name must be at least 2 characters"]
      },
      lastName: { 
        type: String, 
        required: [true, "Last name is required"], 
        trim: true,
        minLength: [2, "Last name must be at least 2 characters"]
      },
      email: { 
        type: String, 
        required: [true, "Email is required"], 
        trim: true, 
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, "Please provide a valid email address"]
      },
      phoneNumber: { type: String, trim: true },
      age: { 
        type: Number, 
        min: [0, "Age cannot be negative"], 
        max: [120, "Please enter a valid age (0-120)"] 
      },
      country: { type: String, trim: true, required: [true, "Country is required"] },
      gender: { type: String, enum: { values: ["Male", "Female"], message: "Gender must be Male or Female" } },
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now },
      notes: [
        {
          body: { type: String, required: true, trim: true },
          addedBy: String,
          createdAt: { type: Date, default: Date.now },
        },
      ],
    },
  ],
});

authUserSchema.pre("save", async function (next) {
  const salt = await bcrypt.genSalt();

  this.password = await bcrypt.hash(this.password, salt);

  next();
});

// authUserSchema.pre("save", async function (next) {
//   const salt = await bcrypt.genSalt();
//   this.password = await bcrypt.hash(this.password, salt);
//   next();
//  });

// Create a model based on that schema
const AuthUser = mongoose.model("User", authUserSchema);

// export the model
module.exports = AuthUser;
