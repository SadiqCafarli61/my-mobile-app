import mongoose, { Schema, Document } from "mongoose";

export interface IContract extends Document {
  contractId: string;
  lender: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string;
  };
  insurance :{
    type:string;
    amount:string;
    expiry:string;
  };
  borrower: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string;
  };
  details: {
    amount: number;
    currency: string;
    issueDate: string;
    returnDate: string;
    interest?: string;
    penalty?: string;
  };
  terms: {
    paymentMethod: string;
    schedule: string;
    agreement: string;
  };
  status: "Ожидает подтверждения" | "Активен" | "Завершен" | "Просрочен" | "Отменен";
  createdAt: Date;
 source:"debt" | "credit"
}

const ContractSchema: Schema = new Schema({
  contractId: { type: String, required: true, unique: true },
  lender: {
    id: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    photoUrl: { type: String },
  },
  borrower: {
    id: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    photoUrl: { type: String },
  },
  details: {
    amount: { type: Number, required: true },
    reason:{type:String,},
    currency: { type: String, required: true },
    issueDate: { type: String, required: true },
    returnDate: { type: String, required: true },
    interest: { type: String },
    penalty: { type: String },
  },
  terms: {
    paymentMethod: { type: String, required: true },
    schedule: { type: String, required: true },
    agreement: { type: String, required: true },
  },
   cardInfo: {
    cardNumber: { type: String },
    expiry: { type: String },
    cvv: { type: String },
  },
  insurance: {
  type: { type: String },
  amount: { type: Number },
  expiry: { type: String }
},
source: {
  type: String,
  enum: ["debt", "credit"],
  
},


  status: { 
    type: String, 
    enum: ["Ожидает подтверждения", "Активен", "Завершен", "Просрочен", "Отменен"], 
    default: "Ожидает подтверждения" 
  },
  
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IContract>("Contract", ContractSchema);
