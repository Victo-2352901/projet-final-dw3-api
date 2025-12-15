import { RouteError } from '@src/common/util/route-errors';
import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';

import MotoRepo from '@src/repos/MotoRepo';
import { IMoto } from '@src/models/Motos';

/******************************************************************************
                                Constants
******************************************************************************/

export const MOTO_NOT_FOUND_ERR = 'Moto non trouvée';

/******************************************************************************
                                Functions
******************************************************************************/

/**
 * Extraire toutes les motos.
 */
function getAll(): Promise<IMoto[]> {
  return MotoRepo.getAll();
}

function getByID(id: string): Promise<IMoto | null> {
  return MotoRepo.getByID(id);
}

function getByMarque(marque: string): Promise<IMoto[]> {
  return MotoRepo.getByMarque(marque);
}

function getByKiloMax(nbKilometre: number): Promise<IMoto[]> {
  return MotoRepo.getByKiloMax(nbKilometre);
}

/**
 * Ajouter un moto.
 */
function addOne(moto: IMoto): Promise<void> {
  return MotoRepo.add(moto);
}

/**
 * Mets à jour un auteur.
 */
async function updateOne(moto: IMoto): Promise<void> {
  return MotoRepo.update(moto);
}

/**
 * Supprimer un auteur par son id
 */
async function _delete(id: string): Promise<void> {
  return MotoRepo.delete(id);
}

/******************************************************************************
                                Export default
******************************************************************************/

export default {
  getAll,
  getByID,
  getByMarque,
  getByKiloMax,
  addOne,
  updateOne,
  delete: _delete,
} as const;