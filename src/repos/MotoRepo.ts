import ENV from '@src/common/constants/ENV';
import { IMoto, Moto } from '@src/models/Motos';

import mongoose from 'mongoose';
import { idText } from 'typescript';
import { U } from 'vitest/dist/chunks/environment.d.cL3nLXbE';
import { M } from 'vitest/dist/chunks/reporters.d.BFLkQcL6';

/******************************************************************************
                                Functions
******************************************************************************/


/**
 * Extraire une moto.
 *
 * @returns {IMoto} La moto qui avait le id désiré
 */
async function getByID(id: string): Promise<IMoto | null> {
  const moto = await Moto.findById(id);

  return moto;
}


async function getByMarque(marque: string): Promise<IMoto[]> {
  const motos = await Moto.find({marque: marque});

  return motos;
}

async function getByKiloMax(nbKilometre: number): Promise<IMoto[]> {
  // Aider par ChatGPT pour cette fonction
  const motos = await Moto.find({ kilometrage: { $lte: nbKilometre } });

  return motos;
}


/**
 * Extraire toutes les motos.
 *
 * @returns {IMoto[]} Un tableau de toutes les motos
 */
async function getAll(): Promise<IMoto[]> {
  const motos = await Moto.find();

  return motos;
}

/**
 * Ajouter une moto.
 *
 * @param {IMoto} moto - Moto à ajouter
 */

async function add(moto: IMoto): Promise<void> {
  const nouvelleMoto = new Moto(moto);
  await nouvelleMoto.save();
}

/**
 * Mettre à jour une moto.
 *
 * @param {IMoto} moto - Moto à modifier
 */
async function update(moto: IMoto): Promise<void> {

  const id  = moto._id;

  const motoAModifier = await Moto.findById(id);

  if (motoAModifier === null) {
    throw new Error('Moto non trouvé');
  }

  motoAModifier.marque = moto.marque;
  motoAModifier.modele = moto.modele;
  motoAModifier.annee = moto.annee;
  motoAModifier.dateMiseEnVente = moto.dateMiseEnVente;
  motoAModifier.disponible = moto.disponible;
  motoAModifier.prix = moto.prix;
  motoAModifier.categories = moto.categories;
  motoAModifier.kilometrage = moto.kilometrage;
  motoAModifier.numero_concessionnaire = moto.numero_concessionnaire;
  motoAModifier.photo = moto.photo;

  await motoAModifier.save();
}

/**
 * Supprimer une moto.
 *
 * @param {string} id -  id de la moto à supprimer
 */
async function delete_(id: string): Promise<void> {
  await Moto.deleteOne({ _id: id });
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