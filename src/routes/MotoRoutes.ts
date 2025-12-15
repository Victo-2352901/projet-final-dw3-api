import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import MotoService from '@src/services/MotoService';
import { IMoto, Moto } from '@src/models/Motos';

import { IReq, IRes } from './common/types';

/******************************************************************************
                                Functions
******************************************************************************/

/**
 * Extraire tous les motos
 */
async function getAll(_: IReq, res: IRes) {
  const motos = await MotoService.getAll();
  res.status(HttpStatusCodes.OK).json({ motos });
}

async function getByID(req: IReq, res: IRes) {
  const id = req.params.id;
  const moto = await MotoService.getByID(id as string);
  res.status(HttpStatusCodes.OK).json({ moto });
}

async function getByMarque(req: IReq, res: IRes){
  const marque =  req.query.marque;

  const motos = await MotoService.getByMarque(marque as string);

  res.status(HttpStatusCodes.OK).json({ motos });
}

async function getByKiloMax(req: IReq, res: IRes){
  const kiloMax =  req.query.kilometrage;

  // console.log(kiloMax);

  const motos = await MotoService.getByKiloMax(kiloMax as number);

  res.status(HttpStatusCodes.OK).json({ motos });
}

/**
 * Ajouter une moto
 * 
 * Retourne 201 si la moto a été ajoutée avec succès
 * Retourne 500 si une erreur est survenue lors de l'ajout de la moto
 */
async function add(req: IReq, res: IRes) {
  const { moto } = req.body;


  try {
    await MotoService.addOne(moto as IMoto);

    res.status(HttpStatusCodes.CREATED).send('La moto à bien été ajoutée.').end();
  }
  catch (error) {
    res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).send('Une erreur est survenue lors de l\'ajout de la moto.').end();
  }
}

/**
 * Mettre à jour une moto
 * 
 * Retourne 200 si la moto a été mise à jour avec succès
 * Retourne 500 si une erreur est survenue lors de la mise à jour de la moto
 */
async function update(req: IReq, res: IRes) {
  const { moto } = req.body;

  console.log(moto);
  



  try {
    await MotoService.updateOne(moto as IMoto);

    res.status(HttpStatusCodes.OK).send('La moto a bien été mise à jour.').end();
  }
  catch (error) {
    res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).send('Une erreur est survenue lors de la mise à jour de la moto.').end();
  }
}

/**
 * Supprimer une moto
 * 
 * Retourne 200 si la moto a été supprimée avec succès
 * Retourne 500 si une erreur est survenue lors de la suppression de la moto
 */
async function delete_(req: IReq, res: IRes) {
  const { id } = req.params;
  try {
    await MotoService.delete(id as string);

    res.status(HttpStatusCodes.OK).send('La moto a bien été supprimée.').end();

  } catch (error) {

    res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).send('Une erreur est survenue lors de la suppression de la moto.').end();
  }
}

/******************************************************************************
                                Export default
******************************************************************************/

export default {
  getAll,
  getByID,
  getByMarque,
  getByKiloMax,
  add,
  update,
  delete: delete_,
} as const;