import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import UserRouter from "./routes/UserRouter";
import MessageModel, { IMessage } from "./models/MessageModel";

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use("/api", UserRouter);

mongoose.connect("mongodb://127.0.0.1:27017/app")
  .then(() => console.log("MongoDB connected"));

// Mesaj interfeysi
interface MessageData {
  senderId: string;
  receiverId: string;
  text: string;
}

io.on("connection", (socket) => {
  console.log("Yeni istifadəçi qoşuldu:", socket.id);

  // İstifadəçi qoşulduqda ID qeyd olunur və öz room-a join edir
  socket.on("join", (userId: string) => {
    socket.data.userId = userId;
    socket.join(userId); // hər user öz room-u
    console.log(`User ${userId} joined`);
  });

  // Mesaj göndərmək
  socket.on("sendMessage", async (msg: MessageData) => {
    try {
      // Mesaj DB-də saxlanır
      const message = await MessageModel.create({ ...msg, read: false });

      // Sender və receiver-lər üçün mesaj göndərilir
      io.to(msg.senderId).to(msg.receiverId).emit("receiveMessage", message);

      // Receiver üçün unread count hesabla
      const unreadCount = await MessageModel.countDocuments({
        receiverId: msg.receiverId,
        read: false
      });

      // Receiver-ə unread count bildirişi göndər
      io.to(msg.receiverId).emit("unreadCount", {
        from: msg.senderId,
        count: unreadCount
      });

    } catch (err) {
      console.error("Message send error:", err);
    }
  });

  // Mesaj oxunduqda update endpoint-i
  socket.on("markAsRead", async ({ senderId, receiverId }) => {
    await MessageModel.updateMany(
      { senderId, receiverId, read: false },
      { read: true }
    );
    // Receiver üçün unread count sıfırla
    io.to(receiverId).emit("unreadCount", { from: senderId, count: 0 });
  });

  socket.on("disconnect", () => {
    console.log("İstifadəçi ayrıldı:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));
