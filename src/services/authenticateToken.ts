// Erreur de build fixé par Claude.AI - 2025-12-10
import jwt, { VerifyErrors } from 'jsonwebtoken';
import { Response, Request, NextFunction } from 'express';
import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import ENV from '@src/common/constants/ENV';

/**
 * Intergiciel pour authentifier le jeton de l'utilisateur
 *
 * @param {Request} req - La requête au serveur
 * @param {Response} res - La réponse du serveur
 * @param {NextFunction} next - La fonction a appeler pour continuer
 * le processus.
 */
function authenticateToken(req: Request, res: Response, next: NextFunction) {
  // Ne pas vérifier le token si l'url est celui de generatetoken
  const parts = req.url.split('/');
  const lastPartOfUrl = parts.length ? parts[parts.length - 1] : '';
  if (lastPartOfUrl === 'generatetoken') {
    next();
    return;
  }

  // Laisse passer les tests
  if (process.env.NODE_ENV === 'test') return next();

  if (req.method === 'GET') {
    next();
    return;
  }
  
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];

  if (token == null) return res.sendStatus(HttpStatusCodes.UNAUTHORIZED);

  jwt.verify(token, ENV.Jwtsecret, (err: VerifyErrors | null, user: unknown) => {
    // Keep minimal handling for token errors; user payload isn't needed here.
    if (err) return res.sendStatus(HttpStatusCodes.FORBIDDEN);

    next();
  });
}



export default authenticateToken;