import { Schema, model } from 'mongoose';
/******************************************************************************
                                 Constants
******************************************************************************/
/******************************************************************************
                                  Types
******************************************************************************/

export interface IUtilisateur {
  _id: string;
  nom: string;
  email: string;
  motDePasse: string;
}

const UserSchema = new Schema<IUtilisateur>({
  nom: {type: String, required: [true, 'Le champ name est requis']},

  email: {type: String, required: [true, 'Le champ email est requis']},

  motDePasse: {type: String, required: [true, 'Le champ password est requis']},
});

/******************************************************************************
                                 Model
******************************************************************************/

export const Utilisateur = model<IUtilisateur>('Utilisateur', UserSchema);