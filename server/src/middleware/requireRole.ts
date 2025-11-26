import { Request, Response, NextFunction } from 'express';

export function requireRole(...allowed: string[]) {
  return (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    const decoded = req.user || {};
    // Check common locations for role info
    const role = decoded.role || decoded.customRole || decoded.roleClaim || (decoded.roles && decoded.roles[0]) || null;
    const isAdmin = decoded.admin === true || decoded.admin === 'true' || decoded.isAdmin === true;
    if (isAdmin) return next();
    if (!role) return res.status(403).json({ error: 'insufficient_role' });
    if (allowed.includes(role)) return next();
    return res.status(403).json({ error: 'insufficient_role' });
  };
}

export default requireRole;
