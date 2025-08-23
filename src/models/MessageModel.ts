import mongoose from "mongoose";

export interface IMessage extends mongoose.Document {
  senderId: string;
  senderName: string;   // əlavə et
  receiverId: string;
  text: string;
  createdAt?: Date;
  read?: boolean;
  senderPhoto?: string;
  contractId?:string
  status?:"Pending" | "Активен" | "Отменен";
}

const MessageSchema = new mongoose.Schema({
  senderId: { type: String, required: true },
  senderName: { type: String,  }, // əlavə et
  receiverId: { type: String,  },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  read: { type: Boolean, default: false },
  senderPhoto: { type: String, default: null },
  contractId:{type:String},
 status: {
    type: String,
    enum: ["Pending", "Активен", "Отменен"], // yalnız bu dəyərlər ola bilər
    default: "Pending",
  },
});

export default mongoose.model<IMessage>("Message", MessageSchema);
