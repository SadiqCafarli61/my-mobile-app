
import express,{NextFunction, Request,Response} from 'express'
import UserModel from '../models/UserModel';
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import MessageModel, { IMessage } from '../models/MessageModel';
import Contract, { IContract } from '../models/Contract';
import Auction from '../models/Auction';
const router = express.Router()

dotenv.config()


interface AuthRequest extends Request {
  user?: any;
}
router.post("/register",async (req:Request,res:Response) => {
    try {
        const {username,email,password,repassword} = req.body
        if(!username || !email || !password || !repassword){
              return res.status(400).json({ message: "Заполните все поля. ❌" });
        }

        if(password !==repassword){
             return res.status(400).json({ message: "Пароли не совпадают. ❌" });
        }
        const existingUser = await UserModel.findOne({email})
        if(existingUser){
             return res.status(400).json({ message: "Этот адрес электронной почты уже существует. ❌" });
        }
        const hashedPassword = await bcrypt.hash(password,10)
        const user = new UserModel({
            username,
            email,
            password:hashedPassword
        })
        await user.save()
        return res.status(201).json({message:"Регистрация успешно завершена ✅"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({message:"Ошибка сервера ❌"})
    }
})

router.post("/login",async (req:Request,res:Response) => {
    try {
        const {email,password}  =req.body
        if(!email || !password){
            return res.status(400).json({message:"Заполните все поля. ❌"})
        }
        const user = await UserModel.findOne({email})
        if(!user){
            return res.status(400).json({message:"Неверный адрес электронной почты или пароль ❌"})
        }
         const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Неверный адрес электронной почты или пароль ❌" });
    }
    if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in .env file");
}
   const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
   return res.status(200).json({
    message:"Успешный вход ✅",
    token,
    user: {
        id:user._id,
        username:user.username,
        email:user.email,

    }
   })
    } catch (error) {
        console.log(error)
         return res.status(500).json({ message: "Ошибка сервера ❌" });
    }
})

// interface UserProps{
//     username:string;
//     email:string;
// }
export const verifyToken = async (req:AuthRequest,res:Response,next:NextFunction) => {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Нет токена ❌" });
    }
    const token = authHeader.split(" ")[1]
      if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in .env file");
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded
    next()
}

router.get("/profile", verifyToken, async (req:AuthRequest, res:Response) => {
try {
    const userId = req.user.id
const user = await UserModel.findById(userId).select( "username email firstName lastName phone idSeries finCode bloodType birthDate birthPlace maritalStatus militaryStatus photoUrl idFrontUrl idBackUrl")
 if (!user) return res.status(404).json({ message: "User tapılmadı ❌" });
 res.json({user})
} catch (error) {
    console.log(error)
    res.status(500).json({message:"Ошибка сервера ❌"})
}
});


interface User {
    id: string;
    username: string;
    email: string;
    password: string;
    phone?: string;
    firstName: string;
    lastName: string;
    idSeries?: string;
    finCode?: string;
    bloodType?: string;
    birthDate?: string;
    birthPlace?:string;
    maritalStatus?: string;
    militaryStatus?: string;
    photoUri?: string | null;
    idFrontUrl?:string | null
    idBackUrl:string | null;
}
interface AuthenticatedRequest extends Request{
    user?:User;
}
router.put("/profile/update",verifyToken,async (req:AuthRequest,res:Response) => {
    try {
        const userId = req.user.id
        const {
             phone,
      firstName,
      lastName,
      idSeries,
      finCode,
      bloodType,
      birthDate,
      birthPlace,
      maritalStatus,
      militaryStatus,
      photoUrl,
      idFrontUrl,
      idBackUrl,
        } = req.body
        const uptadedUser = await UserModel.findByIdAndUpdate(userId, {
             phone,
        firstName,
        lastName,
        idSeries,
        finCode,
        bloodType,
        birthDate,
        birthPlace,
        maritalStatus,
        militaryStatus,
        photoUrl,
        idFrontUrl,
        idBackUrl
        }, {new:true}).select("-password")
        if(!uptadedUser){
            return res.status(404).json({ message: "Пользователь не найден ❌" })
        }
        return res.status(200).json({message:"Профиль обновлен ✅",user:uptadedUser})
    } catch (error) {
        console.log(error)
        res.status(500).json({message:"Ошибка сервера ❌"})
    }
})

router.get("/profile/:userId", verifyToken, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const user = await UserModel.findById(userId).select(
      "firstName lastName phone idSeries finCode bloodType birthDate birthPlace maritalStatus militaryStatus photoUrl idFrontUrl idBackUrl"
    );

    if (!user) {
      return res.status(404).json({ message: "Пользователь не найден ❌" });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});

router.get("/users", verifyToken, async (req:AuthenticatedRequest, res) => {
  try {
    const currentUserId = req.user?.id; // hazırkı istifadəçi ID-si
    const users = await UserModel.find(
      { _id: { $ne: currentUserId } }, // hazırkı istifadəçini çıxarır
      "firstName photoUrl"
    );
    res.json({ users });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});



// ✅ Получение всех сообщений пользователя
router.get("/messages/:chatWithId", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { chatWithId } = req.params;

    const messages = await MessageModel.find({
      $or: [
        { senderId: userId, receiverId: chatWithId },
        { senderId: chatWithId, receiverId: userId }
      ]
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ошибка сервера" });
  }
});
 
// Backend endpoint
router.put("/api/messages/read/:receiverId/:senderId", async (req, res) => {
  const { receiverId, senderId } = req.params;
  await MessageModel.updateMany(
    { receiverId, senderId, read: false },
    { read: true }
  );
  res.send({ success: true });
});
router.get("/messages/unread/:receiverId/:senderId", async (req, res) => {
  const { receiverId, senderId } = req.params;
  const count = await MessageModel.countDocuments({ receiverId, senderId, read: false });
  res.json({ count });
});



// 1️⃣ Müqavilə yaratma (POST /create)
router.post("/contracts/create", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const contractData: IContract = req.body;

    // Statusu başlanğıcda "Ожидает подтверждения" qoyuruq
    contractData.status = "Ожидает подтверждения";

    // Əgər insurance göndərilibsə istifadə et, yoxdursa boş object
    contractData.insurance = req.body.insurance || { type: "", amount: 0, expiry: "" };

    const contract = new Contract(contractData);
    await contract.save();

    req.app.get("io")?.to(contract.borrower.id).emit("contract_notification", {
      contractId: contract.contractId,
      from: contract.lender.firstName + " " + contract.lender.lastName
    });

    res.status(200).json({ message: "Контракт успешно создан, ожидает подтверждения ✅", contract });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});

// 2️⃣ Qarşı tərəfin müqavilələri (GET /incoming/:userId)
router.get("/user/:userId", verifyToken, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const contracts = await Contract.find({
      $or: [{ "lender.id": userId }, { "borrower.id": userId }],
    }).sort({ createdAt: -1 });
    res.status(200).json({ contracts });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});
router.get("/messages/user/:userId", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    // Yalnız həmin istifadəçinin aldığı mesajlar
    const messages = await MessageModel.find({ receiverId: userId }).sort({ createdAt: -1 });
    res.status(200).json({ messages });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});
router.put("/read/:messageId", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { messageId } = req.params;
    const updated = await MessageModel.findByIdAndUpdate(messageId, { read: true }, { new: true });
    if (!updated) return res.status(404).json({ message: "Сообщение не найдено ❌" });
    res.status(200).json({ message: "Сообщение прочитано ✅", updated });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});

// 3️⃣ Müqavilə təsdiqi və ya rədd (PUT /confirm/:contractId)
router.put("/contracts/confirm/:contractId", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { contractId } = req.params;
    const { confirm } = req.body;

    const updatedContract = await Contract.findOneAndUpdate(
      { contractId },
      { status: confirm ? "Активен" : "Отменен" },
      { new: true }
    );

    if (!updatedContract) return res.status(404).json({ message: "Договор не найден ❌" });

    // Mesajlar üçün status update
    await MessageModel.updateMany(
      { contractId },
      { status: updatedContract.status }
    );

    req.app.get("io")?.to(updatedContract.lender.id).emit("contract_confirmed", {
      contractId: updatedContract.contractId,
      status: updatedContract.status
    });
 
    res.status(200).json({
      message: confirm ? "Контракт подтвержден ✅" : "Контракт отклонен ❌",
      contract: updatedContract
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});

 

router.post("/messages/send", verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { receiverId, text, contractId } = req.body;

    const sender = await UserModel.findById(req.user?.id); 
    if (!sender) return res.status(404).json({ message: "Пользователь не найден ❌" });

    const message = new MessageModel({
  senderId: sender._id,
  senderName: sender.firstName + " " + sender.lastName,
  senderPhoto: sender.photoUrl || "",
  receiverId,
  text,
  contractId, // müqavilə ID göndər
  status: "Pending", // mütləq Pending
  read: false,
  createdAt: new Date(),
});


    await message.save();

    req.app.get("io")?.to(receiverId).emit("notification", message);

    res.status(200).json({ message: "Сообщение отправлено ✅", messageData: message });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});
router.get("/contracts/details/:contractId", verifyToken, async (req: Request, res: Response) => {
  try {
    const { contractId } = req.params;

    const contract = await Contract.findOne({ contractId });
    if (!contract) return res.status(404).json({ message: "Контракт не найден ❌" });

    // Lender və borrower məlumatlarını tam gətir
    const lender = await UserModel.findById(contract.lender.id).select(
      "firstName lastName photoUrl phone email"
    );
    const borrower = await UserModel.findById(contract.borrower.id).select(
      "firstName lastName photoUrl phone email"
    );

    res.status(200).json({ contract, lender, borrower });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Ошибка сервера ❌" });
  }
});
// GET /api/contracts/status/:contractId
router.get("/status/:contractId", async (req, res) => {
  try {
    const contract = await Contract.findOne({ contractId: req.params.contractId });
    if (!contract) return res.status(404).json({ message: "Contract not found" });
    res.json({ contract });
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});


router.get("/contracts/all", verifyToken, async (req, res) => {
  try {
    const contracts = await Contract.find().sort({ createdAt: -1 });
    res.json({ contracts });
  } catch (err) {
    res.status(500).json({ message: "Ошибка при получении контрактов" });
  }
});

// 2️⃣ Auction-da iştirak et
router.post("/auctions/join", verifyToken, async (req:AuthRequest, res) => {
  const { contractId } = req.body;
  const userId = req.user.id;

  try {
    let auction = await Auction.findOne({ contractId });
    if (!auction) {
      auction = new Auction({ contractId, participants: [{ userId, joinedAt: new Date() }] });
    } else {
      // Əgər artıq iştirak edibsə
      if (auction.participants.some(p => p.userId === userId)) {
        return res.status(400).json({ message: "Вы уже участвуете в аукционе" });
      }
      auction.participants.push({ userId, joinedAt: new Date() });
    }

    await auction.save();
    res.json({ message: "Вы присоединились к аукциону", auction });
  } catch (err) {
    res.status(500).json({ message: "Ошибка при присоединении к аукциону" });
  }
});

// 3️⃣ Bid əlavə et
router.post("/auctions/bid", verifyToken, async (req: AuthRequest, res) => {
  const { contractId, amount } = req.body;
  const userId = req.user.id;

  try {
    const auction = await Auction.findOne({ contractId });
    if (!auction) return res.status(404).json({ message: "Аукцион не найден" });
    if (auction.status !== "open") return res.status(400).json({ message: "Аукцион закрыт" });

    
    const highestAmount = auction.highestBid?.amount ?? 0;
    if (amount <= highestAmount) {
      return res.status(400).json({ message: "Ставка должна быть выше текущей" });
    }

    auction.highestBid = { userId, amount, createdAt: new Date() };
    await auction.save();

    res.json({ message: "Ставка принята", auction });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Ошибка при добавлении ставки" });
  }
});


export default router