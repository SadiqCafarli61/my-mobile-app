import mongoose from "mongoose";
export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
   phone?: string;
  firstName?: string;
  lastName?: string;
  idSeries?: string;
  finCode?: string;
  bloodType?: string;
  birthDate?: string;
  birthPlace?:string;
  maritalStatus?: string;
  militaryStatus?: string;
  photoUrl?: string;
  idFrontUrl?:string;
  idBackUrl:string;
}

const UserSchema = new mongoose.Schema({
    username: {
        type:String,required:true
    },
    email: {
        type:String,
        required:true,
        unique:true
    },
    password: {
        type:String,
        required:true
    },
     phone: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    idSeries: { type: String },
    finCode: { type: String },
    bloodType: { type: String },
    birthDate: { type: String },
    birthPlace: { type: String },
    maritalStatus: { type: String },
    militaryStatus: { type: String },
    photoUrl: { type: String },
    idFrontUrl:{type:String},
    idBackUrl:{type:String}
},{timestamps:true})

export default mongoose.model<IUser>("users",UserSchema)