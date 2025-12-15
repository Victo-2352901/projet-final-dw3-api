import { IUtilisateur } from '@src/models/Utilisateur';
import UtilisateurRepo from '@src/repos/UtilisateurRepo';


/******************************************************************************
                                Functions
******************************************************************************/

/**
 * Extraire toutes les motos.
 */
function getAll(): Promise<IUtilisateur[]> {
  return UtilisateurRepo.getAll();
}

/******************************************************************************
                                Export default
******************************************************************************/

export default {
  getAll,
} as const;