import mongoose, { Schema } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  preferredLanguage: { type: String, default: "English" },
  assistantName: { type: String, default: "NOVA" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
