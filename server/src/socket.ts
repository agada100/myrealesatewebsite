import { Server as HttpServer } from "http";
import { Server as IOServer, Socket } from "socket.io";
import admin from "./firebase";
import { sendEmail } from "./utils/notifications";
import { ADMIN_EMAIL } from "./config";

let io: IOServer | null = null;

export function initSocket(server: HttpServer) {
  io = new IOServer(server, {
    cors: {
      origin: true,
      credentials: true,
    },
  });

  io.on("connection", (socket: Socket) => {
    // eslint-disable-next-line no-console
    console.log("socket connected", socket.id);

    socket.on("join", (room: string) => {
      socket.join(room);
    });

    socket.on("leave", (room: string) => {
      socket.leave(room);
    });

    socket.on("send_message", async (payload: any) => {
      try {
        const { room, message } = payload;
        // persist message to firestore
        const docRef = await admin.firestore().collection("messages").add({
          room,
          message,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        const saved = await docRef.get();
        io?.to(room).emit("new_message", { id: docRef.id, ...saved.data() });
        try {
          if (ADMIN_EMAIL) {
            const m = message?.text || (message && message.text) || JSON.stringify(message);
            await sendEmail(ADMIN_EMAIL, `New chat message in ${room}`, `<p>${m}</p>`);
          }
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error('notify error', e);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("send_message error", err);
      }
    });

    socket.on("disconnect", () => {
      // eslint-disable-next-line no-console
      console.log("socket disconnected", socket.id);
    });
  });

  return io;
}

export function getIo() {
  return io;
}
