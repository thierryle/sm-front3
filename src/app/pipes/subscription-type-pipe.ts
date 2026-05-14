import { Pipe, PipeTransform } from '@angular/core';
import {SubscriptionDto} from "sm-swagger-client";

@Pipe({
    standalone: true,
    name: 'subscriptionType'
})
export class SubscriptionTypePipe implements PipeTransform {

  transform(value: SubscriptionDto.TypeEnum): string {
    switch (value) {
        case 'NUMBER_ONLINE':
            return 'Carte de cours Zoom';
        case 'NUMBER_PRIVATE':
            return 'Carte de cours individuels';
        case 'NUMBER':
            return 'Carte de cours collectif';
        case 'ANNUAL':
            return 'Cours annuel';
        case 'TRIAL':
            return 'Cours d\'essai collectif';
        case 'TRIAL_ONLINE':
            return 'Cours d\'essai Zoom';
        default:
            return value as string;
    }
  }
}
