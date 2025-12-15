import { isBoolean, isNumber, isObject, isString } from 'jet-validators';
import { parseObject, TParseOnError } from 'jet-validators/utils';

import { isRelationalKey, transIsDate } from '@src/common/util/validators';
import { IModel } from './common/types';
import { isObjectIdOrHexString, ObjectId, SchemaType } from 'mongoose';
import { Schema, model } from 'mongoose';
import { isDate } from 'util/types';



/******************************************************************************
                                 Constants
******************************************************************************/

// const DEFAULT_USER_VALS = (): IUser => ({
//   id: -1,
//   name: '',
//   created: new Date(),
//   email: '',
// });


/******************************************************************************
                                  Types
******************************************************************************/


export interface IMoto {
  _id: string;
  numero_concessionnaire: string;
  marque: string;
  modele: string;
  annee: number;
  dateMiseEnVente: Date;
  disponible: boolean;
  prix: number;
  categories: string[];
  kilometrage: number;
  photo: string;
}


const MotoSchema = new Schema<IMoto>({
  numero_concessionnaire: { type: String, required: [true, 'Le champ numero_concessionnaire est requis'], maxlength: [60, 'La longueur maximal du champ numero_concessionnaire est de 60 caractères'] },
  marque: { type: String, required: [true, 'Le champ marque est requis'], maxlength: [30, 'La longueur maximal du champ marque est de 30 caractères'] },
  modele: { type: String, required: [true, 'Le champ modele est requis'],maxlength: [50, 'La longueur maximal du champ modèle est de 50 caractères'] },
  annee: { type: Number, required: [true, 'Le champ annee est requis'],  },
  dateMiseEnVente: { type: Date, required: [true, 'Le champ dateMiseEnVente est requis'] },
  disponible: { type: Boolean, required: [true, 'Le champ disponible est requis'] },
  prix: { type: Number, required: [true, 'Le champ prix est requis'],
    validate: {
      validator: function (prix: number) {
        return prix >= 100;
      },
      message: 'Le prix minimum est de 100',
    } },
  categories: { type: [String], required: [true, 'Le champ categories est requis'] },
  kilometrage: { type: Number, required: [true, 'Le champ kilometrage est requis'], 
    validate: {
      validator: function (kilometrage: number) { 
        return kilometrage >= 0;
      },
      message: 'Le kilométrage ne peut pas être négatif',
    },
  },
  photo: { type: String, required: [true, 'Le champ photo est requis'] },
});

export const Moto = model<IMoto>('Moto', MotoSchema);  
