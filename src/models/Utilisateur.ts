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
  nom: {type: String, required: [true, 'Le champ name est requis'], minLength:[1, "Le nom doit minimalement avoir un caractère"] ,maxLength:[100, "Le nom ne peut pas dépasser 100 caractères"]},

  email: {type: String, required: [true, 'Le champ email est requis'], minLength:[10, "L'email doit minimalement avoir 10 caractères"],maxLength:[100, "L'email ne peut pas dépasser 100 caractères"]},

  motDePasse: {type: String, required: [true, 'Le champ password est requis'],  minLength:[5, "Le mot de passe doit minimalement avoir 5 caractères"],maxLength:[100, "Le mot de passe ne peut pas dépasser 100 caractères"]}
}
)

/******************************************************************************
                                 Model
******************************************************************************/

export const Utilisateur = model<IUtilisateur>('Utilisateur', UserSchema);