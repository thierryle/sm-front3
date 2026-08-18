import { Injectable } from '@angular/core';
import {PriceDto} from "sm-swagger-client";
import SubscriptionTypeEnum = PriceDto.SubscriptionTypeEnum;

export const APPLICATION_NAME = 'Dance School';

export interface CodeLabel {
    code: string;
    label: string;
}

export interface TabInfo {
    code: string;
    title: string;
    index: number;
}

export enum EditTab {
    Infos,
    Image,
    Password
}

export enum ActionEnum {
    Book,
    WaitingList,
    Unsubscribe
}

export enum ConnexionEnum {
    Login,
    Register,
    Otp,
    Password
}

export const SIZE_MD = '720px';
export const SIZE_LG = '800px';

export const genders: CodeLabel[] = [
    {code: 'M', label: 'Garçon'},
    {code: 'F', label: 'Fille'}
];

export const schoolRoles: CodeLabel[] = [
    {code: 'DIRECTOR', label: 'Directeur'},
    {code: 'PENDING_DIRECTOR', label: 'Directeur (en attente)'},
    {code: 'EMPLOYEE', label: 'Employé'},
    {code: 'TEACHER', label: 'Professeur'},
    {code: 'STUDENT', label: 'Elève'},
    {code: 'CONTACT', label: 'Contact'}
];

export const applicationRoles: CodeLabel[] = [
    {code: 'ADMIN', label: 'Administrateur'},
    {code: 'VIEWER', label: 'Consultant'},
    {code: 'GUEST', label: 'Invité'}
];

export const roles: CodeLabel[] = [
    ...schoolRoles,
    ...applicationRoles
];

export const personStatuses: CodeLabel[] = [
    {code: 'ACTIVE', label: 'Actif'},
    {code: 'INACTIVE', label: 'Inactif'},
    {code: 'LOCKED', label: 'Bloqué'},
    {code: 'TEMP', label: 'En cours d\'inscription'}
];

export const cardSubscriptionTypes: CodeLabel[] = [
    {code: 'NUMBER', label: 'Carte de cours collectifs'},
    {code: 'NUMBER_ONLINE', label: 'Carte de cours Zoom'}
];

export const trialSubscriptionTypes: CodeLabel[] = [
    {code: 'TRIAL', label: 'Cours d\'essai collectif'},
    {code: 'TRIAL_ONLINE', label: 'Cours d\'essai Zoom'}
];

export const privateSubscriptionTypes: CodeLabel[] = [
    {code: 'NUMBER_PRIVATE', label: 'Carte de cours particuliers' }
];

export const annualSubscriptionTypes: CodeLabel[] = [
    {code: 'ANNUAL', label: 'Cours à l\'année'}
];

export const registrationOnlySubscriptionTypes: CodeLabel[] = [
    {code: 'REGISTRATION_ONLY', label: 'Adhésion uniquement'}
];

export const subscriptionTypes: CodeLabel[] = [
    ...cardSubscriptionTypes,
    ...annualSubscriptionTypes,
    ...trialSubscriptionTypes,
    ...privateSubscriptionTypes
];

export const restrictions: CodeLabel[] = [
    {code: 'PUBLIC', label: 'Public'},
    {code: 'SCHOOL', label: 'Réservé à l\'école'}
];

export const daysOfWeek: CodeLabel[] = [
    {code: 'MONDAY', label: 'Lundi'},
    {code: 'TUESDAY', label: 'Mardi'},
    {code: 'WEDNESDAY', label: 'Mercredi'},
    {code: 'THURSDAY', label: 'Jeudi'},
    {code: 'FRIDAY', label: 'Vendredi'},
    {code: 'SATURDAY', label: 'Samedi'},
    {code: 'SUNDAY', label: 'Dimanche'}
];

export const registrationStatuses: CodeLabel[] = [
    {code: 'CONFIRMED', label: 'Confirmé'},
    {code: 'PENDING', label: 'En attente'}
];

@Injectable({
  providedIn: 'root'
})
export class ReferentielService {
    // getPriceLabel(price: PriceDto): string {
    //     let label: string = '';
    //     switch (price.subscriptionType) {
    //         case SubscriptionTypeEnum.Number:
    //             if (price.number === 1) {
    //                 label += '1 cours collectif';
    //             } else {
    //                 label += 'Carte de ' + price.number + ' cours collectifs';
    //             }
    //             break;
    //         case SubscriptionTypeEnum.NumberOnline:
    //             if (price.number === 1) {
    //                 label += '1 cours Zoom';
    //             } else {
    //                 label += 'Carte de ' + price.number + ' cours Zoom';
    //             }
    //             break;
    //         case SubscriptionTypeEnum.NumberPrivate:
    //             if (price.number === 1) {
    //                 label += '1 cours individuel';
    //             } else {
    //                 label += 'Pack initiation - ' + price.number + ' cours individuels';
    //             }
    //             break;
    //         case SubscriptionTypeEnum.Trial:
    //             label += price.number + ' cours d\'essai collectif';
    //             break;
    //         case SubscriptionTypeEnum.TrialOnline:
    //             label += price.number + ' cours d\'essai Zoom';
    //             break;
    //         case SubscriptionTypeEnum.Annual:
    //             label += 'Abonnement annuel ' + price.duration + ' mn';
    //             break;
    //     }
    //     label += ' - ' + price.value + ' €';
    //     if (price.name) {
    //         label += ' (' + price.name + ')';
    //     }
    //     return label;
    // }

    getPriceLabel(price: PriceDto): string {
        let label: string;
        switch (price.subscriptionType) {
            case SubscriptionTypeEnum.Number:
                label = price.number === 1 ? '1 cours collectif' : `Carte de ${price.number} cours collectifs`;
                break;
            case SubscriptionTypeEnum.NumberOnline:
                label = price.number === 1 ? '1 cours Zoom' : `Carte de ${price.number} cours Zoom`;
                break;
            case SubscriptionTypeEnum.NumberPrivate:
                label = price.number === 1 ? '1 cours individuel' : `Pack initiation - ${price.number} cours individuels`;
                break;
            case SubscriptionTypeEnum.Trial:
                label = `${price.number} cours d'essai collectif`;
                break;
            case SubscriptionTypeEnum.TrialOnline:
                label = `${price.number} cours d'essai Zoom`;
                break;
            case SubscriptionTypeEnum.Annual:
                label = `Abonnement annuel ${price.duration} mn`;
                break;
            default:
                label = '';
        }
        label += ` - ${price.value} €`;
        if (price.name) {
            label += ` (${price.name})`;
        }
        return label;
    }
}
