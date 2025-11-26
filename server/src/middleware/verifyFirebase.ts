import { Request, Response, NextFunction } from "express";
import admin from "../firebase";

export interface AuthRequest extends Request {
  user?: any;
}

export async function verifyFirebaseToken(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) return res.status(401).json({ error: "missing_token" });
    const idToken = authHeader.split(" ")[1];
    const decoded = await admin.auth().verifyIdToken(idToken);
    req.user = decoded;
    return next();
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('verifyFirebaseToken error', e);
    return res.status(401).json({ error: 'invalid_token' });
  }
}

export default verifyFirebaseToken;
