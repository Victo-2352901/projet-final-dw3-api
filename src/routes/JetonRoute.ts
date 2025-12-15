import JetonService from '@src/services/JetonService';
import {IUtilisateur} from '@src/models/Utilisateur';
import { IReq, IRes } from './common/types';
// **** Functions **** //

/******************************************************************************
                                Constants
******************************************************************************/

// const Validators = {
//   generatetoken: parseReq({ userLogin: User.testlogin }),
// } as const;

/**
 * Générer un jeton.
 *
 * @param {IReq} req - La requête au serveur
 * @param {IRes} res - La réponse du serveur
 */
async function generateToken(req: IReq, res: IRes) {
  // console.log(req);
  const userLogin = req.body.userLogin as IUtilisateur;
  const token = await JetonService.generateToken(userLogin);
  return res.send({ token: token });
}

// **** Export default **** //

export default {
  generateToken,
} as const;