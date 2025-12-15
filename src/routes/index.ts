import { Router } from 'express';

import Paths from '@src/common/constants/Paths';
import MotoRoutes from './MotoRoutes';
import JetonRoute from './JetonRoute';
import { Route } from 'react-router-dom';
import UtilisateurRoute from './UtilisateurRoute';




/******************************************************************************
                                Setup
******************************************************************************/

const apiRouter = Router();

const tokenRouter = Router();

tokenRouter.post(Paths.GenerateToken.Get, JetonRoute.generateToken);

apiRouter.use(Paths.GenerateToken.Base, tokenRouter);


const utilisateurRouter = Router();

utilisateurRouter.get(Paths.Utilisateur.Get, UtilisateurRoute.getAll);

apiRouter.use(Paths.Utilisateur.Base, utilisateurRouter);

// ** Add UserRouter ** //

// Init router
const motoRouter = Router();

motoRouter.get(Paths.Motos.Get, MotoRoutes.getAll);
motoRouter.get(Paths.Motos.GetById, MotoRoutes.getByID);

motoRouter.get(Paths.Motos.GetByMarque, MotoRoutes.getByMarque);
motoRouter.get(Paths.Motos.GetByKiloMax, MotoRoutes.getByKiloMax);

motoRouter.post(Paths.Motos.Add, MotoRoutes.add);
motoRouter.put(Paths.Motos.Update, MotoRoutes.update);
motoRouter.delete(Paths.Motos.Delete, MotoRoutes.delete);

apiRouter.use(Paths.Motos.Base, motoRouter);


/******************************************************************************
                                Export default
******************************************************************************/

export default apiRouter;
