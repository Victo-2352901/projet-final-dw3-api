import { IUtilisateur, Utilisateur } from '@src/models/Utilisateur';

/******************************************************************************
                                Functions
******************************************************************************/
/**
 * Extraire toutes les motos.
 *
 * @returns {IUtilisateur[]} Un tableau de toutes les utilisateurs
 */
async function getAll(): Promise<IUtilisateur[]> {
  const Utilisateurs = await Utilisateur.find();

  return Utilisateurs;
}

/******************************************************************************
                                Export default
******************************************************************************/

export default {
  getAll,
} as const;